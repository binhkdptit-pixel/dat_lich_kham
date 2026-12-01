//Chuẩn hóa lỗi nghiệp vụ và lỗi async.
//HttpError và asyncHandler.


import { RequestHandler } from "express";

//Lỗi có status HTTP, message và details tùy chọn; controller dùng để trả 400/403/404/409.
export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

// Express 4 không tự chuyển lỗi của hàm async sang middleware xử lý lỗi.
//Bao hàm async trong Promise.resolve; lỗi reject được chuyển cho next để errorHandler xử lý.
export const asyncHandler = (handler: RequestHandler): RequestHandler =>
  (req, res, next) => { Promise.resolve(handler(req, res, next)).catch(next); };
