// Chuẩn hoá và kiểm tra số điện thoại Việt Nam: 0xxxxxxxxx (10 số) hoặc +84xxxxxxxxx
export const normalizePhone = (value: unknown): string =>
  String(value ?? "").replace(/[\s.\-()]/g, "");

export const PHONE_REGEX = /^(0\d{9}|\+84\d{9})$/;
export const PHONE_MESSAGE = "Số điện thoại phải có 10 chữ số bắt đầu bằng 0 (ví dụ 0901234567) hoặc +84 và 9 chữ số";