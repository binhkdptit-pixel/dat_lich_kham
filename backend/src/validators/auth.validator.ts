import { body } from "express-validator";

const PHONE_RULE = /^0\d{9}$/;
const PHONE_MESSAGE = "Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng 0";

// Đăng ký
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
    .trim()
    .notEmpty().withMessage("Số điện thoại là bắt buộc")
    .matches(PHONE_RULE).withMessage(PHONE_MESSAGE),
];

// Đăng nhập
export const loginRules = [
  body("email")
    .trim()
    .isEmail().withMessage("Email không hợp lệ"),
  body("password")
    .notEmpty().withMessage("Vui lòng nhập mật khẩu"),
];

// Cập nhật hồ sơ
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
    .trim()
    .matches(PHONE_RULE).withMessage(PHONE_MESSAGE),
  body("password")
    .optional()
    .isLength({ min: 6 }).withMessage("Mật khẩu mới tối thiểu 6 ký tự"),

  // Đổi mật khẩu thì bắt buộc nhập mật khẩu hiện tại
  body("currentPassword")
    .if(body("password").exists())
    .notEmpty().withMessage("Cần nhập mật khẩu hiện tại để đổi mật khẩu"),
];