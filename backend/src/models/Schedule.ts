//Schema Mongoose mô tả một ca làm việc trong MongoDB



import { Schema, model } from "mongoose";

const scheduleSchema = new Schema({
  doctor: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },    //ObjectId tham chiếu tới bản ghi Doctor. required bắt buộc phải có bác sĩ.
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
}, { timestamps: true });

scheduleSchema.index({ doctor: 1, date: 1 });
export default model("Schedule", scheduleSchema);       //Tạo model Schedule dùng để gọi find/create/save/delete.
