//Router chỉ giữ ba API lịch hẹn 


import { Router } from "express";
import { getAppointments, getDoctorAppointments, updateStatus } from "../controllers/appointment.controller";     //Lấy controller xem danh sách và cập nhật trạng thái
import { auth } from "../middlewares/auth";
import { authorize } from "../middlewares/authorize";
import { asyncHandler } from "../utils/http";

const router = Router();
router.get("/doctor", auth, authorize("doctor"), asyncHandler(getDoctorAppointments));       //Yêu cầu auth, rồi role doctor. Controller lấy lịch theo hồ sơ bác sĩ của req.user.
router.get("/", auth, authorize("admin"), asyncHandler(getAppointments));                    //Yêu cầu auth, rồi role doctor. Controller lấy lịch theo hồ sơ bác sĩ của req.user.
router.patch("/:id/status", auth, authorize("doctor", "admin"), asyncHandler(updateStatus));  //Cho doctor/admin qua middleware; controller bổ sung kiểm tra bác sĩ có sở hữu lịch hay không.
export default router;
