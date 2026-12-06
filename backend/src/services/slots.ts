//Service tính khung giờ làm việc và giờ còn trống; được API bác sĩ và quy tắc ca dùng lại.


import Appointment from "../models/Appointment";
import Doctor from "../models/Doctor";
import Schedule from "../models/Schedule";
import { HttpError } from "../utils/http";
import { appointmentTime, formatTime, minutes } from "../utils/time";


//Doctor.exists kiểm tra bác sĩ có tồn tại. Không có thì trả 404.
export async function requireDoctor(id: string): Promise<void> {
  if (!await Doctor.exists({ _id: id })){
    throw new HttpError(404, "Không tìm thấy bác sĩ")
  };
}

//Schedule.find theo doctor/date và sắp xếp giờ bắt đầu. map đổi document thành các cặp start/end.
export async function getWorkingSlots(doctor: string, date: Date) {
  const schedules = await Schedule.find({ doctor, date }).sort({ startTime: 1 });
  let periods = schedules.map(s => ({ startTime: s.startTime, endTime: s.endTime }));
  // Có ca trong ngày thì chỉ dùng ca đã khai báo. Chưa có ca: mặc định thứ 2 đến thứ 7.
  if (periods.length === 0 && date.getUTCDay() !== 0) {
    periods = [{ startTime: "08:00", endTime: "11:30" }, { startTime: "13:30", endTime: "16:30" }];
  }
  //minutes đổi giờ thành số; mỗi bước tăng 30. Điều kiện time+30 <= end đảm bảo slot kết thúc đúng hoặc trước giờ hết ca. Set tránh trùng giờ.
  const slots = new Set<string>();
  for (const period of periods) {
    // Một lượt khám dài 30 phút và phải kết thúc trước hoặc đúng giờ hết ca.
    for (let time = minutes(period.startTime); time + 30 <= minutes(period.endTime); time += 30) {
      slots.add(formatTime(time));
    }
  }
  return { slots: [...slots].sort(), source: schedules.length ? "schedule" : "default" };
}

//Lấy các lịch chưa cancelled; busy là tập giờ đã đặt. 
export async function getAvailableSlots(doctor: string, date: Date) {
  const working = await getWorkingSlots(doctor, date);
  const booked = await Appointment.find({ doctor, date, status: { $ne: "cancelled" } }).select("timeSlot");
  const busy = new Set(booked.map(a => a.timeSlot));
  //Kết quả giữ slot không bận và có appointmentTime lớn hơn hiện tại; trả cả source để biết dùng ca thật hay mặc định.
  return {
    source: working.source,
    // Frontend dùng workingSlots để hiện cả giờ đã có người đặt ở trạng thái không chọn được.
    workingSlots: working.slots,
    slots: working.slots.filter(time => !busy.has(time) && appointmentTime(date, time) > Date.now()),
  };
}
