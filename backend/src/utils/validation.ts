//Các hàm kiểm tra dữ liệu đầu vào dùng chung.
//Kiểm tra ObjectId và chuỗi.


import { isObjectIdOrHexString } from "mongoose";
import { HttpError } from "./http";


//Yêu cầu chuỗi và đúng định dạng ObjectId Mongo; sai thì ném 400. 
export function objectId(value: unknown, label = "ID"): string {
  if (typeof value !== "string" || !isObjectIdOrHexString(value)) {
    throw new HttpError(400, `${label} không hợp lệ`);
  }
  //Chuyển chữ thường để so sánh thống nhất.
  return value.toLowerCase();
}

//Bắt buộc là chuỗi, trim khoảng trắng, không rỗng và không vượt độ dài tối đa.
export function requiredText(value: unknown, label: string, max = 200): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new HttpError(400, `${label} bắt buộc và không quá ${max} ký tự`);
  }
  //trim khoảng trắng
  return value.trim();
}

//Nếu undefined thì bỏ qua; nếu có giá trị thì áp dụng quy tắc chuỗi bắt buộc.
export function optionalText(value: unknown, label: string, max = 2000): string | undefined {
  return value === undefined ? undefined : requiredText(value, label, max);
}
