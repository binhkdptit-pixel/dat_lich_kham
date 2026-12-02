import { Request, Response } from "express";
import Appointment from "../models/Appointment";
import Doctor from "../models/Doctor";
import { HttpError } from "../utils/http";
import { objectId, requiredText } from "../utils/validation";
import { appointmentTime, parseDate } from "../utils/time";
import { withDoctorLock } from "../services/doctorLock";

const statuses = ["pending", "confirmed", "completed", "cancelled"];

function listFilter(req: Request): Record<string, unknown> {
  const filter: Record<string, unknown> = {};
  if (req.query.date !== undefined) filter.date = parseDate(req.query.date);
  if (req.query.status !== undefined) {
    if (typeof req.query.status !== "string" || !statuses.includes(req.query.status)) throw new HttpError(400, "Trạng thái không hợp lệ");
    filter.status = req.query.status;
  }
  return filter;
}

export async function getDoctorAppointments(req: Request, res: Response) {
  //Controller tìm hồ sơ Doctor bằng req.user._id; filter luôn giới hạn vào bác sĩ đó, sau đó lọc date/status nếu có.
  const filter = listFilter(req);
  const doctor = await Doctor.findOne({ user: req.user!._id }).select("_id").lean();
  if (!doctor) throw new HttpError(403, "Tài khoản chưa được liên kết với hồ sơ bác sĩ");
  filter.doctor = doctor._id;
  res.json(await Appointment.find(filter).sort({ date: 1, timeSlot: 1 }));
}

export async function getAppointments(req: Request, res: Response) {
  //listFilter kiểm tra date/status; query doctor được kiểm tra ObjectId.
  const filter = listFilter(req);
  if (req.query.doctor !== undefined) filter.doctor = objectId(req.query.doctor, "ID bác sĩ");
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new HttpError(400, "page từ 1 đến 100000, limit từ 1 đến 100 và phải là số nguyên");
  }
  const [data, total] = await Promise.all([
    //populate lấy thông tin bác sĩ; skip/limit cắt trang.
    Appointment.find(filter).populate({ path: "doctor", select: "user specialty", populate: [{ path: "user", select: "name" }, { path: "specialty", select: "name" }] }).sort({ date: 1, timeSlot: 1, _id: 1 }).skip((page - 1) * limit).limit(limit),
    Appointment.countDocuments(filter),
  ]);
  //JSON gồm data và pagination để frontend biết tổng số trang.
  res.json({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

export async function updateStatus(req: Request, res: Response) {
  const id = objectId(req.params.id);
  const original = await Appointment.findById(id);
  if (!original) throw new HttpError(404, "Không tìm thấy lịch hẹn");
  if (req.user!.role === "doctor") {
    const doctor = await Doctor.findOne({ user: req.user!._id }).select("_id").lean();
    if (!doctor || String(doctor._id) !== String(original.doctor)) throw new HttpError(403, "Bác sĩ chỉ được thao tác lịch hẹn của mình");
  }
  const status = req.body.status;
  if (typeof status !== "string" || !statuses.includes(status)) throw new HttpError(400, "Trạng thái không hợp lệ");
  const updated = await withDoctorLock(String(original.doctor), async () => {
    const appointment = await Appointment.findById(id);
    if (!appointment) throw new HttpError(404, "Không tìm thấy lịch hẹn");
    const transitions: Record<string, string[]> = {
      pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"], completed: [], cancelled: [],
    };
    // Không cho nhảy thẳng từ chờ duyệt sang hoàn thành, hay mở lại lịch đã hủy.
    if (!transitions[appointment.status]?.includes(status)) throw new HttpError(409, `Không thể chuyển từ ${appointment.status} sang ${status}`);
    if (status === "completed") {
      if (appointmentTime(appointment.date, appointment.timeSlot) > Date.now()) throw new HttpError(409, "Chưa đến giờ khám, không thể hoàn thành lịch hẹn");
      appointment.result = requiredText(req.body.result, "Kết quả khám", 5000);
    } else if (req.body.result !== undefined) throw new HttpError(400, "Chỉ ghi kết quả khám khi hoàn thành lịch hẹn");
    appointment.status = status as typeof appointment.status;
    return appointment.save();
  });
  res.json(updated);
}
