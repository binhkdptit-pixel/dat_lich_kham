//Chuyển lỗi thành response JSON để client nhận cùng một cấu trúc.
//Chuyển lỗi thành mã HTTP và JSON.



import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { HttpError } from "../utils/http";

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Trùng giá trị duy nhất (ví dụ email)
  //Lỗi unique Mongo trả 409 và nêu trường bị trùng.
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "Dữ liệu";
    return res.status(409).json({ message: `${field} đã tồn tại` });
  }
  // Lỗi kiểm tra dữ liệu của Mongoose
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  // Mã (id) sai định dạng
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Mã (id) không hợp lệ" });
  }
  //Dùng mã status của HttpError; kèm message/details.
  if (err.status) {
    return res.status(err.status).json({ message: err.message, details: err.details });
  }
  //Ghi log ở server rồi trả 500; không gửi stack trace cho client.
  console.error(err);
  res.status(err.statusCode || 500).json({ message: err.message || "Lỗi server" });
};
