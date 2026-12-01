import { Router } from "express";
import { getAppointments, getDoctorAppointments, updateStatus } from "../controllers/appointment.controller";
import { auth } from "../middlewares/auth";
import { authorize } from "../middlewares/authorize";
import { asyncHandler } from "../utils/http";

const router = Router();
router.get("/doctor", auth, authorize("doctor"), asyncHandler(getDoctorAppointments));
router.get("/", auth, authorize("admin"), asyncHandler(getAppointments));
router.patch("/:id/status", auth, authorize("doctor", "admin"), asyncHandler(updateStatus));
export default router;
