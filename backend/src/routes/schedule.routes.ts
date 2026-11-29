import { Router } from "express";
import { auth } from "../middlewares/auth";
import { authorize } from "../middlewares/authorize";
import { asyncHandler } from "../utils/http";
import { createSchedule, deleteSchedule, getSchedules, updateSchedule } from "../controllers/schedule.controller";

const router = Router();
router.use(auth, authorize("doctor", "admin"));
router.get("/", asyncHandler(getSchedules));
router.post("/", asyncHandler(createSchedule));
router.put("/:id", asyncHandler(updateSchedule));
router.delete("/:id", asyncHandler(deleteSchedule));
export default router;
