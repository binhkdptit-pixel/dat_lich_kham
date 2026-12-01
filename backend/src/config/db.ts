//Nơi kết nối MongoDB và khởi tạo index Appointment chống đặt trùng.

import mongoose from "mongoose";
import Appointment from "../models/Appointment";

//Đọc chuỗi kết nối từ .env; thiếu cấu hình thì ném lỗi.
export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("Thiếu MONGO_URI trong file .env");
  await mongoose.connect(uri);
  // Tạo index chống đặt trùng trước khi server bắt đầu nhận request.
  //Chờ Mongoose tạo index trước khi server nhận request.
  await Appointment.init();
  console.log("MongoDB connected");
};
