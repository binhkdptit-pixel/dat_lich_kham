//File ánh xạ bốn endpoint quản lý ca và bảo vệ bằng quyền nhóm.


import { Router } from "express";       //Router tạo nhóm route
import { auth } from "../middlewares/auth";         //auth xác thực JWT
import { authorize } from "../middlewares/authorize";       //authorize lọc role
import { asyncHandler } from "../utils/http";                //asyncHandler bắt lỗi async
import { createSchedule, deleteSchedule, getSchedules, updateSchedule } from "../controllers/schedule.controller";    //nơi xử lý nghiệp vụ

const router = Router();
router.use(auth, authorize("doctor", "admin"));         //Áp dụng hai lớp bảo vệ cho mọi route phía sau: đăng nhập trước, sau đó phải có role bác sĩ hoặc admin.

//Mỗi dòng ghép HTTP method và path với hàm controller.
// id là ID ca lấy từ URL. Thứ tự middleware đảm bảo chỉ người hợp lệ mới chạy controller.
router.get("/", asyncHandler(getSchedules));
router.post("/", asyncHandler(createSchedule));
router.put("/:id", asyncHandler(updateSchedule));
router.delete("/:id", asyncHandler(deleteSchedule));
export default router;     //Cho phép app.ts import và đăng ký router này.
