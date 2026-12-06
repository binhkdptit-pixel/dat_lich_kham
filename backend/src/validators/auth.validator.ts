import { body } from "express-validator";
import { normalizePhone, PHONE_REGEX, PHONE_MESSAGE } from "./phone";

// Đăng ký: số điện thoại bắt buộc và đúng định dạng
export const registerRules = [
  body("name")
    .trim()
    .notEmpty().withMessage("Họ tên là bắt buộc")
    .isLength({ max: 100 }).withMessage("Họ tên tối đa 100 ký tự"),
  body("email")
    .trim()
    .isEmail().withMessage("Email không hợp lệ"),
  body("password")
    .isLength({ min: 6 }).withMessage("Mật khẩu tối thiểu 6 ký tự"),
  body("phone")
    .customSanitizer(normalizePhone)
    .notEmpty().withMessage("Số điện thoại là bắt buộc").bail()
    .matches(PHONE_REGEX).withMessage(PHONE_MESSAGE),
];

// Đăng nhập: email và mật khẩu
export const loginRules = [
  body("email")
    .trim()
    .isEmail().withMessage("Email không hợp lệ"),
  body("password")
    .notEmpty().withMessage("Vui lòng nhập mật khẩu"),
];

// Cập nhật hồ sơ: các trường không bắt buộc, nhưng nếu gửi số điện thoại thì phải đúng định dạng
export const updateMeRules = [
  body("name")
    .optional()
    .isString().withMessage("Họ tên phải là chuỗi")
    .bail()
    .isLength({ min: 1, max: 100 }).withMessage("Họ tên từ 1 đến 100 ký tự"),
  body("email")
    .optional()
    .isEmail().withMessage("Email không hợp lệ"),
  body("phone")
    .optional()
    .customSanitizer(normalizePhone)
    .matches(PHONE_REGEX).withMessage(PHONE_MESSAGE),
  body("password")
    .optional()
    .isLength({ min: 6 }).withMessage("Mật khẩu mới tối thiểu 6 ký tự"),

  // Đổi mật khẩu thì bắt buộc nhập mật khẩu hiện tại để xác nhận
  body("currentPassword")
    .if(body("password").exists())
    .notEmpty().withMessage("Cần nhập mật khẩu hiện tại để đổi mật khẩu"),
];