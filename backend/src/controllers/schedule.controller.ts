//Controller chính của bốn API ca; đọc request, kiểm tra quyền và phối hợp model/service.  


import { Request, Response } from "express";
import Schedule from "../models/Schedule";
import Doctor from "../models/Doctor";
import Appointment from "../models/Appointment";
import { HttpError } from "../utils/http";
import { objectId } from "../utils/validation";
import { appointmentTime, formatTime, minutes, parseDate, today } from "../utils/time";
import { requireDoctor } from "../services/slots";
import { withDoctorLock } from "../services/doctorLock";           //withDoctorLock khóa thao tác cùng bác sĩ.

// JWT xác thực User; hồ sơ Doctor có ID riêng nên tra cứu theo user._id.
//Admin phải gửi ID bác sĩ. Bác sĩ thì tìm Doctor bằng {user: req.user._id}. 
async function doctorIdForRequest(req: Request, requestedId?: unknown): Promise<string> {
  if (req.user!.role === "admin"){
    return objectId(requestedId, "ID bác sĩ")
  };
  const doctor = await Doctor.findOne({ user: req.user!._id }).select("_id").lean();

  //Nếu không có hồ sơ hoặc cố chỉ định ID người khác, trả 403. Hàm trả Doctor._id để dùng trong các truy vấn ca.
  if (!doctor){
    throw new HttpError(403, "Tài khoản chưa được liên kết với hồ sơ bác sĩ")
  };
  if (requestedId !== undefined && String(requestedId) !== String(doctor._id)){
    throw new HttpError(403, "Bác sĩ chỉ được thao tác dữ liệu của mình")
  };
  return String(doctor._id);
}

//Admin được thao tác mọi ca. Bác sĩ lấy ID hồ sơ của mình rồi so với doctorId của ca; sai thì trả 403.
async function checkScheduleOwner(req: Request, doctorId: unknown): Promise<void> {
  if (req.user!.role === "admin"){
    return
  };
  const ownDoctorId = await doctorIdForRequest(req);
  if (ownDoctorId !== String(doctorId)){
    throw new HttpError(403, "Bác sĩ chỉ được thao tác dữ liệu của mình")
  } ;
}

//filter ban đầu rỗng. Query doctor nếu có sẽ được kiểm tra ObjectId và quyền. 
export async function getSchedules(req: Request, res: Response) {
  //auth xác minh token; authorize cho phép doctor/admin.
  const filter: Record<string, unknown> = {};
  if (req.query.doctor !== undefined) {
    filter.doctor = objectId(req.query.doctor, "ID bác sĩ");
    await checkScheduleOwner(req, filter.doctor);
  }
  //Với role doctor, server ghi đè filter bằng hồ sơ của chính họ để không thể xem người khác bằng cách sửa query.
  // Bác sĩ luôn bị giới hạn theo ID trong token, không lấy ID tùy ý từ query.
  if (req.user!.role === "doctor"){
    filter.doctor = await doctorIdForRequest(req)
  };
  //. Nếu có date, parseDate kiểm tra định dạng. Schedule.find đọc dữ liệu; populate lấy tên bác sĩ/chuyên khoa; sort sắp ngày và giờ.
  if (req.query.date !== undefined){
    filter.date = parseDate(req.query.date)
  };

  // Bác sĩ luôn bị giới hạn vào hồ sơ gắn với tài khoản đang đăng nhập.
  if (req.user!.role === "doctor") filter.doctor = await doctorIdForRequest(req);
  // Ngày trong query được kiểm tra định dạng trước khi dùng làm bộ lọc.
  if (req.query.date !== undefined) filter.date = parseDate(req.query.date);
  // populate lấy tên bác sĩ/chuyên khoa; sort xếp ca theo ngày rồi giờ bắt đầu.
  res.json(await Schedule.find(filter).populate({ path: "doctor", select: "user specialty", populate: [{ path: "user", select: "name" }, { path: "specialty", select: "name" }] }).sort({ date: 1, startTime: 1 }));
}

//minutes kiểm tra định dạng HH:mm và đổi sang số phút. start phải nhỏ hơn end; độ dài ca chia hết cho 30. Ngày và thời điểm bắt đầu không được ở quá khứ.
function validatePeriod(date: Date, startTime: unknown, endTime: unknown) {
  const start = minutes(startTime);
  const end = minutes(endTime);
  if (start >= end || (end - start) % 30 !== 0) {
    throw new HttpError(400, "Giờ kết thúc phải sau giờ bắt đầu; độ dài ca phải chia hết cho 30 phút");
  }
  if (date.toISOString().slice(0, 10) < today() || appointmentTime(date, startTime as string) <= Date.now()) {
    throw new HttpError(400, "Không được tạo hoặc chuyển ca vào thời gian đã qua");
  }
}

//Tạo điều kiện Mongo: ca cũ bắt đầu trước lúc ca mới kết thúc và ca cũ kết thúc sau lúc ca mới bắt đầu.
async function checkOverlap(doctor: string, date: Date, startTime: string, endTime: string, except?: string) {
  // Hai ca trùng nhau khi ca cũ bắt đầu trước lúc ca mới kết thúc và ngược lại.
  const filter: Record<string, unknown> = { doctor, date, startTime: { $lt: endTime }, endTime: { $gt: startTime } };
  if (except) filter._id = { $ne: except };

  //Nếu có bản ghi thỏa cả hai, hai khoảng giao nhau. except loại chính ca đang sửa khỏi phép so sánh.
  if (await Schedule.exists(filter)){
    throw new HttpError(409, "Ca làm việc bị trùng giờ với ca đã có")
  };
}

//Tìm lịch pending/confirmed. Lọc lịch trong tương lai mà timeSlot không còn trong tập hợp hợp lệ. Nếu có, ném lỗi 409 kèm appointmentIds.
async function protectAppointments(doctor: string, date: Date, except?: string, added?: { startTime: string; endTime: string }) {
  const filter: Record<string, unknown> = { doctor, date };
  if (except) filter._id = { $ne: except };
  let periods = (await Schedule.find(filter)).map(s => ({ startTime: s.startTime, endTime: s.endTime }));
  if (added){
    periods.push(added)
  };
  if (periods.length === 0 && date.getUTCDay() !== 0) {
    periods = [{ startTime: "08:00", endTime: "11:30" }, { startTime: "13:30", endTime: "16:30" }];
  }
  const valid = new Set<string>();
  for (const period of periods) {
    for (let t = minutes(period.startTime); t + 30 <= minutes(period.endTime); t += 30) valid.add(formatTime(t));
  }
  const appointments = await Appointment.find({ doctor, date, status: { $in: ["pending", "confirmed"] } });
  // Thêm ca đầu tiên cũng có thể làm mất khung mặc định mà bệnh nhân đã đặt trước đó.
  const invalid = appointments.filter(a => appointmentTime(a.date, a.timeSlot) > Date.now() && !valid.has(a.timeSlot));
  if (invalid.length) throw new HttpError(409, "Thay đổi ca sẽ làm mất khung giờ của lịch hẹn sắp tới", { appointmentIds: invalid.map(a => a.id) });
}

//Lấy Doctor ID theo người dùng hoặc body admin; kiểm tra ngày/giờ; xác nhận Doctor tồn tại. Trong khóa, kiểm tra trùng và lịch hẹn rồi Schedule.create. Trả 201 và ca mới.
export async function createSchedule(req: Request, res: Response) {
  //. doctorIdForRequest đổi User đăng nhập thành Doctor._id hoặc kiểm tra ID do admin gửi.
  const doctor = await doctorIdForRequest(req, req.body.doctor);
  const date = parseDate(req.body.date);     //parseDate/minutes/validatePeriod kiểm tra định dạng
  const { startTime, endTime } = req.body;
  validatePeriod(date, startTime, endTime);
  await requireDoctor(doctor);
  const schedule = await withDoctorLock(doctor, async () => {
    //checkOverlap phát hiện giờ giao với ca cũ.
    await checkOverlap(doctor, date, startTime, endTime);
    await protectAppointments(doctor, date, undefined, { startTime, endTime });
    return Schedule.create({ doctor, date, startTime, endTime });
  });
  res.status(201).json(schedule);
}

//Kiểm tra ID, tìm ca; không thấy trả 404. Bác sĩ phải sở hữu ca. Nếu body cố đổi doctor, trả 400.
export async function updateSchedule(req: Request, res: Response) {
  const id = objectId(req.params.id);
  const original = await Schedule.findById(id);
  if (!original){
    throw new HttpError(404, "Không tìm thấy ca làm việc")
  };
  await checkScheduleOwner(req, original.doctor);
  if (req.body.doctor !== undefined && objectId(req.body.doctor) !== String(original.doctor)) {
    throw new HttpError(400, "Không được đổi bác sĩ của ca; hãy tạo ca mới");
  }
  const updated = await withDoctorLock(String(original.doctor), async () => {
    // Đọc lại sau khi giữ khóa để tránh dùng dữ liệu cũ của request khác.
    const schedule = await Schedule.findById(id);
    if (!schedule) throw new HttpError(404, "Không tìm thấy ca làm việc");
    const date = req.body.date === undefined ? schedule.date : parseDate(req.body.date);
    const startTime = req.body.startTime ?? schedule.startTime;
    const endTime = req.body.endTime ?? schedule.endTime;
    validatePeriod(date, startTime, endTime);
    await checkOverlap(String(schedule.doctor), date, startTime, endTime, id);
    if (date.getTime() !== schedule.date.getTime()) await protectAppointments(String(schedule.doctor), schedule.date, id);
    await protectAppointments(String(schedule.doctor), date, id, { startTime, endTime });
    schedule.set({ date, startTime, endTime });
    return schedule.save();
  });
  res.json(updated);
}

//Tìm và kiểm quyền; khóa Doctor; tìm lịch sắp tới trong khung giờ. 
//Có lịch thì trả 409 cùng ID/count. Nếu không, bảo vệ những lịch khác rồi deleteOne; trả thông báo thành công.
export async function deleteSchedule(req: Request, res: Response) {
  const id = objectId(req.params.id);
  const original = await Schedule.findById(id);
  if (!original){
    throw new HttpError(404, "Không tìm thấy ca làm việc")
  };
  await checkScheduleOwner(req, original.doctor);
  await withDoctorLock(String(original.doctor), async () => {
    const schedule = await Schedule.findById(id);
    if (!schedule){
      throw new HttpError(404, "Không tìm thấy ca làm việc")
    };
    const appointments = await Appointment.find({ doctor: schedule.doctor, date: schedule.date, status: { $in: ["pending", "confirmed"] } });
    const upcoming = appointments.filter(a => appointmentTime(a.date, a.timeSlot) > Date.now() && a.timeSlot >= schedule.startTime && a.timeSlot < schedule.endTime);
    // Chọn cách cảnh báo và chặn xóa, để bác sĩ xử lý lịch hẹn trước rồi mới xóa ca.
    if (upcoming.length) throw new HttpError(409, "Ca còn lịch hẹn sắp tới, cần hủy hoặc xử lý lịch hẹn trước khi xóa", { appointmentIds: upcoming.map(a => a.id), count: upcoming.length });
    await protectAppointments(String(schedule.doctor), schedule.date, id);
    await schedule.deleteOne();
  });
  res.json({ message: "Đã xóa ca làm việc" });
}
