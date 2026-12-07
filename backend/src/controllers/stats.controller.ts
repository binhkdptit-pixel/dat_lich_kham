import { Request, Response } from "express";
import Appointment from "../models/Appointment";
import Doctor from "../models/Doctor";
import User from "../models/User";

//  trả về "hôm nay theo giờ Việt Nam" dưới dạng nhãn ngày 00:00 UTC
//  cộng 7 giờ (UTC+7) rồi lấy 10 ký tự đầu, ví dụ "2026-11-28"
const todayLabel = () => {
  const vn = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  return new Date(`${vn}T00:00:00.000Z`);
};

// GET /api/stats  (chỉ admin)
// GET /api/stats  (chỉ admin)
export async function getStats(_req: Request, res: Response) {
  const populateDoctor = {
    path: "doctor",
    select: "user specialty",
    populate: [
      { path: "user", select: "name" },
      { path: "specialty", select: "name" },
    ],
  };

  const [doctors, patients, byStatus, todayAppointments, upcoming] =
    await Promise.all([
      Doctor.countDocuments(),
      User.countDocuments({ role: "patient" }),
      Appointment.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Appointment.find({ date: todayLabel() })
        .populate(populateDoctor)
        .sort({ timeSlot: 1 }),
      // lịch chờ xử lý từ hôm nay trở đi, gần nhất trước
      Appointment.find({
        date: { $gte: todayLabel() },
        status: { $in: ["pending", "confirmed"] },
      })
        .populate(populateDoctor)
        .sort({ date: 1, timeSlot: 1 })
        .limit(20),
    ]);

  const appointments: Record<string, number> = {
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };
  for (const row of byStatus) appointments[row._id] = row.count;

  res.json({
    doctors,
    patients,
    appointments,
    total: Object.values(appointments).reduce((a, b) => a + b, 0),
    today: todayAppointments,
    upcoming,
  });
}
