import { Request, Response } from "express";
import Appointment from "../models/Appointment";
import Doctor from "../models/Doctor";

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
