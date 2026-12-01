// // Router() --> tạo một bộ định tuyến riêng cho nhóm API lịch hẹn, sau đó được gắn vào /api/appointments ở file chính
import { Router } from "express";
import {
  cancelAppointment,
  createMyAppointment,
  deleteAppointment,
  getAppointmentById,
  getMyAppointments,
  updateMyAppointment,
} from "../controllers/booking.controller";

// auth	Middleware của bình --> kiểm tra token JWT, gắn người dùng vào req.user (controller của bạn dùng req.user!._id)
import { auth } from "../middlewares/auth";

// authorize(...roles)	Middleware của bình -->  chỉ cho các vai trò được liệt kê đi tiếp, sai vai trò trả 403
import { authorize } from "../middlewares/authorize";

// thứ tự trong mỗi dòng rất quan trọng: auth chạy trước (biết bạn là ai), rồi authorize (bạn có quyền không),
// rồi mới tới controller. Chưa đăng nhập thì bị chặn ngay ở auth (401), không bao giờ tới authorize.

const router = Router();

// :id chỉ khớp 24 ký tự hex, để "/my" và "/doctor" (của an) không bị nuốt vào ":id"
const ID = ":id([0-9a-fA-F]{24})";

router.post("/", auth, authorize("patient"), createMyAppointment);
router.get("/my", auth, authorize("patient"), getMyAppointments);
router.get(
  `/${ID}`,
  auth,
  authorize("patient", "doctor", "admin"),
  getAppointmentById,
);
router.put(`/${ID}`, auth, authorize("patient"), updateMyAppointment);
router.patch(
  `/${ID}/cancel`,
  auth,
  authorize("patient", "admin"),
  cancelAppointment,
);
router.delete(`/${ID}`, auth, authorize("patient", "admin"), deleteAppointment);

export default router;
