import { Request, Response } from "express";
import Appointment from "../models/Appointment";
import Doctor from "../models/Doctor";
import { withDoctorLock } from "../services/doctorLock";
import { getAvailableSlots, requireDoctor } from "../services/slots";
import { HttpError } from "../utils/http";
import { minutes, parseDate } from "../utils/time";
import { objectId, requiredText } from "../utils/validation";

// appointment.controller.ts (phần xử lý lịch hẹn của bác sĩ và admin do an phụ trách).

// STATUSES --> danh sách 4 trạng thái hợp lệ, dùng để kiểm tra tham số
const STATUSES = ["pending", "confirmed", "completed", "cancelled"];

// DOCTOR_POPULATE --> cấu hình populate lồng nhau: lấy bác sĩ, rồi lấy user.name (tên bác sĩ nằm ở User) và specialty.name
const DOCTOR_POPULATE = {
  path: "doctor",
  select: "user specialty",
  populate: [
    { path: "user", select: "name" },
    { path: "specialty", select: "name" },
  ],
};

// Lý do khám là thông tin tùy chọn; nếu có nhập thì giới hạn 500 ký tự.
function appointmentReason(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, "Lý do khám phải là chuỗi");
  const reason = value.trim();
  if (reason.length > 500) throw new HttpError(400, "Lý do khám không quá 500 ký tự");
  return reason;
}

// isOwner(appointment, req) --> kiểm tra lịch này có phải của người đang đăng nhập không (patient lưu id người đặt)
const isOwner = (appointment: { patient: unknown }, req: Request) =>
  String(appointment.patient) === String(req.user!._id);

// GET /api/appointments/my  (bệnh nhân): lịch của mình, lọc theo ?status=
export async function getMyAppointments(req: Request, res: Response) {
  const filter: Record<string, unknown> = { patient: req.user!._id };
  const { status } = req.query;
  if (status !== undefined) {
    if (typeof status !== "string" || !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }
    filter.status = status;
  }
  const list = await Appointment.find(filter)
    .populate(DOCTOR_POPULATE)
    .sort({ date: -1, timeSlot: -1 });
  res.json(list);
}

// GET /api/appointments/:id  (chủ lịch, bác sĩ của lịch, admin)
export async function getAppointmentById(req: Request, res: Response) {
  const appointment = await Appointment.findById(req.params.id).populate(
    DOCTOR_POPULATE,
  );
  if (!appointment)
    return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });

  const role = req.user!.role;
  let allowed =
    role === "admin" || (role === "patient" && isOwner(appointment, req));
  if (role === "doctor") {
    // Bác sĩ chỉ xem được lịch gửi đến hồ sơ bác sĩ của chính mình
    const myProfile = await Doctor.findOne({ user: req.user!._id })
      .select("_id")
      .lean();
    const doctorId = (appointment.doctor as any)?._id;
    allowed =
      !!myProfile && !!doctorId && String(doctorId) === String(myProfile._id);
  }
  if (!allowed)
    return res
      .status(403)
      .json({ message: "Bạn không có quyền xem lịch hẹn này" });
  res.json(appointment);
}

// PATCH /api/appointments/:id/cancel  (chủ lịch, admin)
// huỷ xong, lịch rời khỏi chỉ mục chống trùng nên khung giờ được nhả cho người khác.
export async function cancelAppointment(req: Request, res: Response) {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment)
    return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
  if (req.user!.role !== "admin" && !isOwner(appointment, req)) {
    return res
      .status(403)
      .json({ message: "Bạn chỉ được huỷ lịch hẹn của chính mình" });
  }
  if (appointment.status === "completed") {
    return res
      .status(409)
      .json({ message: "Không thể huỷ lịch hẹn đã hoàn thành" });
  }
  if (appointment.status === "cancelled") {
    return res.status(409).json({ message: "Lịch hẹn đã được huỷ trước đó" });
  }
  appointment.status = "cancelled";
  await appointment.save();
  res.json(appointment);
}

// DELETE /api/appointments/:id  (chủ lịch, admin): chỉ xoá lịch ĐÃ HUỶ
export async function deleteAppointment(req: Request, res: Response) {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment)
    return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
  if (req.user!.role !== "admin" && !isOwner(appointment, req)) {
    return res
      .status(403)
      .json({ message: "Bạn chỉ được xoá lịch hẹn của chính mình" });
  }
  if (appointment.status !== "cancelled") {
    return res.status(409).json({ message: "Chỉ xoá được lịch hẹn đã huỷ" });
  }
  await appointment.deleteOne();
  res.json({ message: "Đã xoá lịch hẹn" });
}

// Hai bệnh nhân cùng đặt một khung giờ: chỉ mục duy nhất của database là lớp bảo vệ cuối cùng
const rethrowIfDuplicate = (e: unknown): never => {
  if ((e as { code?: number })?.code === 11000)
    throw new HttpError(409, "Khung giờ này đã có người đặt");
  throw e;
};

// POST /api/appointments  (bệnh nhân): đặt lịch
// Kiểm tra ở code (khung giờ trống của D, trong khoá của bác sĩ) và ở database (chỉ mục duy nhất).
export async function createMyAppointment(req: Request, res: Response) {
  const doctor = objectId(req.body.doctor, "ID bác sĩ");
  const date = parseDate(req.body.date);
  minutes(req.body.timeSlot);
  const timeSlot = req.body.timeSlot as string;
  const reason = appointmentReason(req.body.reason);
  const phone = requiredText(
    req.body.phone ?? req.user!.phone,
    "Số điện thoại",
    20,
  );
  if (!/^\+?[0-9]{9,15}$/.test(phone))
    throw new HttpError(400, "Số điện thoại cần có từ 9 đến 15 chữ số");
  await requireDoctor(doctor);

  const appointment = await withDoctorLock(doctor, async () => {
    const available = await getAvailableSlots(doctor, date);
    if (!available.slots.includes(timeSlot)) {
      throw new HttpError(
        409,
        "Khung giờ đã có người đặt, đã qua hoặc ngoài ca làm việc",
      );
    }
    try {
      // Người đặt lấy từ token, không nhận từ body (tránh giả mạo)
      return await Appointment.create({
        patient: req.user!._id,
        patientName: req.user!.name,
        phone,
        doctor,
        date,
        timeSlot,
        reason,
        status: "pending",
      });
    } catch (e) {
      return rethrowIfDuplicate(e);
    }
  });
  res.status(201).json(appointment);
}

// PUT /api/appointments/:id  (chủ lịch): sửa lý do hoặc đổi ngày giờ khi lịch còn pending
export async function updateMyAppointment(req: Request, res: Response) {
  const { date, timeSlot, reason } = req.body;
  if (date === undefined && timeSlot === undefined && reason === undefined) {
    throw new HttpError(400, "Không có thông tin nào để cập nhật");
  }
  const newDate = date === undefined ? undefined : parseDate(date);
  if (timeSlot !== undefined) minutes(timeSlot);
  const newReason = reason === undefined ? undefined : appointmentReason(reason);

  const found = await Appointment.findById(req.params.id);
  if (!found) throw new HttpError(404, "Không tìm thấy lịch hẹn");
  if (!isOwner(found, req))
    throw new HttpError(403, "Bạn chỉ được sửa lịch hẹn của chính mình");

  const updated = await withDoctorLock(String(found.doctor), async () => {
    // Đọc lại trong khoá: trạng thái có thể vừa đổi (ví dụ bác sĩ vừa xác nhận)
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) throw new HttpError(404, "Không tìm thấy lịch hẹn");
    if (appointment.status !== "pending") {
      throw new HttpError(409, "Chỉ sửa được lịch hẹn đang chờ xác nhận");
    }
    const targetDate = newDate ?? appointment.date;
    const targetSlot: string = timeSlot ?? appointment.timeSlot;
    const moved =
      targetDate.getTime() !== appointment.date.getTime() ||
      targetSlot !== appointment.timeSlot;
    if (moved) {
      const available = await getAvailableSlots(
        String(appointment.doctor),
        targetDate,
      );
      if (!available.slots.includes(targetSlot)) {
        throw new HttpError(
          409,
          "Khung giờ đã có người đặt, đã qua hoặc ngoài ca làm việc",
        );
      }
    }
    appointment.date = targetDate;
    appointment.timeSlot = targetSlot;
    if (newReason !== undefined) appointment.reason = newReason;
    try {
      return await appointment.save();
    } catch (e) {
      return rethrowIfDuplicate(e);
    }
  });
  res.json(updated);
}
