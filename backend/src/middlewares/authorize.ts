//Kiểm tra quyền theo vai trò sau khi auth đã nạp user.
//Cho qua hoặc chặn theo role.


import { Request, Response, NextFunction } from "express";
import { Role } from "../models/User";

// Cách dùng: authorize("admin") hoặc authorize("doctor", "admin")
//Nhận một hay nhiều role cần cho route và trả về middleware.
export const authorize =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    //Trả 401 vì chưa xác thực.
    if (!req.user) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }
    //Trả 403; người dùng đã đăng nhập nhưng thiếu quyền.
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Bạn không có quyền thực hiện thao tác này" });
    }
    //Cho phép request đi tới controller nếu quyền hợp lệ.
    next();   
  };