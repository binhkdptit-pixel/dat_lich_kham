# Đặt lịch khám bệnh (dat_lich_kham)

Đồ án môn Lập trình web, **Nhóm 8**. Hệ thống web giúp bệnh nhân tìm bác sĩ theo chuyên khoa và đặt lịch khám theo khung giờ còn trống. Bác sĩ quản lý ca làm việc và xác nhận lịch hẹn. Quản trị viên quản lý chuyên khoa, bác sĩ, người dùng và lịch hẹn.

**Bản đang triển khai**
- Giao diện: https://dat-lich-kham-eight.vercel.app
- API: https://dat-lich-kham-bpn1.onrender.com/api (kiểm tra nhanh: `/api/health`)

## Mục lục

1. [Tính năng](#1-tính-năng)
2. [Thành viên và phân công](#2-thành-viên-và-phân-công)
3. [Đối chiếu với lịch sử commit](#3-đối-chiếu-với-lịch-sử-commit)
4. [Công nghệ sử dụng](#4-công-nghệ-sử-dụng)
5. [Cấu trúc thư mục](#5-cấu-trúc-thư-mục)
6. [Cơ sở dữ liệu](#6-cơ-sở-dữ-liệu)
7. [Cài đặt và chạy dự án](#7-cài-đặt-và-chạy-dự-án)
8. [Biến môi trường](#8-biến-môi-trường)
9. [Dữ liệu mẫu và tài khoản kiểm thử](#9-dữ-liệu-mẫu-và-tài-khoản-kiểm-thử)
10. [Các API](#10-các-api)
11. [Bảo mật và phân quyền](#11-bảo-mật-và-phân-quyền)
12. [Kiểm thử](#12-kiểm-thử)
13. [Triển khai](#13-triển-khai)
14. [Quy trình làm việc nhóm](#14-quy-trình-làm-việc-nhóm)
15. [Hạn chế và hướng phát triển](#15-hạn-chế-và-hướng-phát-triển)
16. [Nguồn dữ liệu và tài liệu](#16-nguồn-dữ-liệu-và-tài-liệu)

## 1. Tính năng

| Vai trò | Chức năng |
|---|---|
| Khách | Xem trang chủ, danh sách bác sĩ (lọc theo chuyên khoa, tìm theo tên), chi tiết bác sĩ, đăng ký, đăng nhập, xem các trang giới thiệu |
| Bệnh nhân | Đặt lịch khám (chọn chuyên khoa, bác sĩ, ngày, khung giờ còn trống), xem lịch của mình, sửa hoặc huỷ lịch, cập nhật hồ sơ |
| Bác sĩ | Quản lý ca làm việc (thêm, sửa, xoá), xem lịch hẹn gửi đến mình, xác nhận và đánh dấu hoàn thành lịch |
| Quản trị viên | Quản lý chuyên khoa, bác sĩ (tạo kèm tài khoản), người dùng (sửa, đổi vai trò, khoá tài khoản), lịch hẹn (đổi trạng thái), xem thống kê tổng quan |

## 2. Thành viên và phân công

Nhóm trưởng: Không Đức Bình (A), theo bảng phân công.

| Thành viên | MSSV | Chức năng (giao diện, API, CSDL) | Collection | Nhánh Git |
|---|---|---|---|---|
| A - Không Đức Bình (nhóm trưởng) | B25DCCC034 | Xác thực và quản lý người dùng, triển khai, điều phối nhóm | User | feature/auth, feature/users, feature/deploy |
| B - Trần Ngọc Hoàng Anh (H.anh) | B25DCCC022 | Chuyên khoa và bác sĩ | Specialty, Doctor | feature/specialties, feature/doctors, feature/shared-components |
| C - Trần Tiến Đạt (T.đạt) | B25DCCC291 | Đặt lịch khám và thống kê | Appointment | feature/booking, feature/stats, feature/seed |
| D - Nguyễn Xuân An (An) | B25DCCC004 | Lịch làm việc và xử lý lịch hẹn | Schedule | feature/schedules, feature/doctor-appointments, feature/testing-responsive |

## 3. Đối chiếu với lịch sử commit

Số liệu tính trên nhánh `main` đến 06/12/2026.

- Tổng: 150 commit (95 commit thường, 55 commit merge), 36 PR đã merge.

| Thành viên | Tác giả commit | Số commit | Thời gian | PR đã merge |
|---|---|---|---|---|
| A - Bình | Khong Duc Binh | 36 | 08/11 – 06/12 | #1, #4, #8, #11, #19, #20, #21, #22, #24, #26, #27, #28, #31, #32, #33, #34, #37, #38 |
| B - H.anh | Hoang | 18 | 19/11 – 04/12 | #5, #6, #10, #12, #13, #35 |
| C - T.đạt | Tiến Đạt, TienDat_07 | 27 | 22/11 – 04/12 | #7, #9, #14, #16, #17, #18, #30, #36 |
| D - An | NguyenXuanAn07 | 14 | 21/11 – 03/12 | #15, #23, #29 |

Ghi chú:
- PR #2 là revert của PR #1. PR #4 merge lại `feature/auth` sau khi revert.
- PR #29 (giao diện đặt lịch cho bệnh nhân) do An thực hiện.
- Hai nhánh `feature/doctor-appointments` và `feature/testing-responsive` trong kế hoạch chưa xuất hiện trên lịch sử `main`.

## 4. Công nghệ sử dụng

| Phần | Công nghệ | Ghi chú |
|---|---|---|
| Giao diện | React 18, TypeScript, Vite, React Router 6, Zustand 5, Axios | Quản lý trạng thái bằng Zustand, gọi API bằng Axios |
| Backend | Node.js 20, Express 4, TypeScript, Mongoose 8 | Tổ chức theo routes, controllers, models, middlewares |
| Xác thực | JWT (jsonwebtoken), bcryptjs | Băm mật khẩu, token có thời hạn |
| Kiểm tra dữ liệu | express-validator 7 | Kiểm tra đầu vào ở từng route |
| Cơ sở dữ liệu | MongoDB | Atlas khi triển khai, MongoDB trên máy khi phát triển |
| Triển khai | Render (backend), Vercel (frontend), MongoDB Atlas | Có file `render.yaml` và `vercel.json` |

## 5. Cấu trúc thư mục

```
dat_lich_kham/
├── backend/                 API Express + Mongoose
│   ├── src/
│   │   ├── models/          User, Specialty, Doctor, Schedule, Appointment
│   │   ├── routes/          khai báo endpoint và quyền truy cập
│   │   ├── controllers/     xử lý nghiệp vụ
│   │   ├── services/        tính khung giờ trống, khoá ca làm việc
│   │   ├── middlewares/     auth, authorize, validate, errorHandler, notFound
│   │   ├── validators/      quy tắc kiểm tra dữ liệu
│   │   └── seed/            script nạp dữ liệu mẫu
│   └── scripts/
├── frontend/                Giao diện React + TypeScript
│   └── src/
│       ├── pages/           các trang theo vai trò
│       ├── components/      thành phần dùng chung (bảng, modal, toast...)
│       ├── stores/          store Zustand cho bác sĩ, chuyên khoa
│       ├── store/           store Zustand cho lịch hẹn
│       ├── context/         AuthContext (đăng nhập, phiên làm việc)
│       ├── routes/          ProtectedRoute (chặn trang theo vai trò)
│       └── api/             cấu hình Axios
├── docs/                    tài liệu API và dữ liệu mẫu
├── render.yaml              cấu hình triển khai backend
└── README.md
```

## 6. Cơ sở dữ liệu

| Collection | Mô tả | Trường chính | Liên kết |
|---|---|---|---|
| `users` | Tài khoản đăng nhập | name, email (duy nhất), password (đã băm), phone, role (`patient`, `doctor`, `admin`), isActive | — |
| `specialties` | Chuyên khoa | name (duy nhất, không phân biệt hoa thường), description | — |
| `doctors` | Hồ sơ bác sĩ | user, specialty, experience, description, avatarUrl, scheduleLock | `user` → users; `specialty` → specialties |
| `schedules` | Ca làm việc của bác sĩ | doctor, ngày trong tuần, giờ bắt đầu, giờ kết thúc, độ dài mỗi khung | `doctor` → doctors |
| `appointments` | Lịch hẹn | patient, patientName, phone, doctor, date, timeSlot, reason, status (`pending`, `confirmed`, `completed`, `cancelled`) | `patient` → users; `doctor` → doctors |

Chống đặt trùng lịch ở tầng cơ sở dữ liệu: collection `appointments` có chỉ mục duy nhất trên (doctor, date, timeSlot) cho các lịch chưa huỷ. Hai bệnh nhân không thể đặt cùng một khung giờ của một bác sĩ, kể cả khi gửi yêu cầu cùng lúc.

Khung giờ trống được tính từ ca làm việc của bác sĩ và các lịch đã đặt. Khung mặc định khi bác sĩ chưa có ca: 08:00–11:30 và 13:30–16:30, mỗi khung 30 phút.

## 7. Cài đặt và chạy dự án

### 7.1 Yêu cầu

- Node.js 20 trở lên (kiểm tra bằng `node -v`)
- Git
- MongoDB: cài MongoDB Community Server trên máy, hoặc dùng cụm MongoDB Atlas
- VS Code (khuyến nghị)

### 7.2 Lấy mã nguồn

```bash
git clone https://github.com/binhkdptit-pixel/dat_lich_kham.git
cd dat_lich_kham
```

### 7.3 Chạy backend

```bash
cd backend
cp .env.example .env
```

Windows PowerShell dùng `Copy-Item .env.example .env`. Mở `backend/.env` và điền các biến theo mục 8.

```bash
npm ci
npm run seed
npm run dev
```

- `npm run seed` là tuỳ chọn, dùng để nạp dữ liệu mẫu. Xem cảnh báo ở mục 9 trước khi chạy.
- Kết quả đúng: có dòng `MongoDB connected` và `Server chạy tại http://localhost:5000`.
- Kiểm tra nhanh: mở `http://localhost:5000/api/health`, phải thấy `{"status":"ok"}`.

### 7.4 Chạy frontend

Mở terminal mới (nút `+` trên thanh terminal), không tắt terminal backend.

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Windows PowerShell dùng `Copy-Item .env.example .env`. Mở `http://localhost:5173`.

### 7.5 Kiểm tra nhanh sau khi chạy

1. Mở `http://localhost:5173`: trang chủ hiển thị đầy đủ nội dung.
2. Vào `/bac-si`: danh sách bác sĩ hiện ra (cần đã chạy `npm run seed`).
3. Đăng nhập bằng tài khoản admin trong mục 9, vào `/admin`.

## 8. Biến môi trường

Backend (`backend/.env`):

| Biến | Ý nghĩa | Ghi chú |
|---|---|---|
| `PORT` | Cổng chạy backend | Mặc định 5000 |
| `MONGO_URI` | Chuỗi kết nối MongoDB | Local: `mongodb://127.0.0.1:27017/dat_lich_kham`. Atlas: chuỗi `mongodb+srv://...` |
| `CLIENT_URL` | Địa chỉ frontend được phép gọi API | Nhiều địa chỉ cách nhau bằng dấu phẩy. Mặc định `http://localhost:5173` |
| `JWT_SECRET` | Chuỗi bí mật để ký token đăng nhập | Đặt chuỗi dài và ngẫu nhiên |
| `JWT_EXPIRES_IN` | Thời hạn token | Ví dụ `7d` |

Frontend (`frontend/.env`):

| Biến | Ý nghĩa | Giá trị khi chạy local |
|---|---|---|
| `VITE_API_URL` | Địa chỉ API backend | `http://localhost:5000/api` |

Không đưa `.env`, `JWT_SECRET`, `MONGO_URI` lên Git. Các file `.env` đã nằm trong `.gitignore`.

## 9. Dữ liệu mẫu và tài khoản kiểm thử

Lệnh `npm run seed` (chạy trong thư mục `backend`) **xoá toàn bộ dữ liệu** trong database đang kết nối, rồi tạo dữ liệu mẫu gồm:

- 1 tài khoản quản trị: `admin@test.com`
- Nhiều tài khoản bệnh nhân: `benhnhan1@test.com`, `benhnhan2@test.com`, ...
- 3 chuyên khoa: Nội tổng quát, Nhi khoa, Da liễu
- 3 bác sĩ: `bacsi1@test.com`, `bacsi2@test.com`, `bacsi3@test.com`, kèm ca làm việc và lịch hẹn mẫu
- Mật khẩu chung của tài khoản mẫu được đặt trong `backend/src/seed/seed.ts`, hằng số `PASSWORD`.

Lưu ý:
- Chỉ chạy seed trên database local hoặc database dùng thử.
- Với chuỗi `mongodb+srv` (Atlas), seed bị chặn trừ khi đặt biến `SEED_FORCE=1`.
- Ảnh bác sĩ mẫu không nằm trong seed. Xem mục 16.

## 10. Các API

Tất cả API nằm dưới `/api`. Dữ liệu gửi và nhận dạng JSON. Lỗi trả về dạng `{ "message": "..." }`. Lỗi kiểm tra dữ liệu (400) có thêm mảng `errors`.

Cột "Quyền": **Công khai** (không cần đăng nhập), **Đăng nhập** (mọi vai trò), hoặc tên vai trò được phép.

**Xác thực và tài khoản**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/auth/register` | Công khai | Đăng ký bệnh nhân. Email trùng trả 409 |
| POST | `/api/auth/login` | Công khai | Đăng nhập, trả token |
| GET | `/api/auth/me` | Đăng nhập | Thông tin tài khoản hiện tại |
| PUT | `/api/auth/me` | Đăng nhập | Sửa hồ sơ, đổi mật khẩu |

**Người dùng (quản trị)**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/users` | admin | Danh sách, lọc theo vai trò, phân trang |
| POST | `/api/users` | admin | Tạo người dùng với vai trò bất kỳ |
| PUT | `/api/users/:id` | admin | Sửa thông tin, đổi vai trò, khoá hoặc mở khoá |
| DELETE | `/api/users/:id` | admin | Xoá người dùng |

**Chuyên khoa**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/specialties` | Công khai | Danh sách chuyên khoa |
| POST | `/api/specialties` | admin | Thêm chuyên khoa |
| PUT | `/api/specialties/:id` | admin | Sửa chuyên khoa |
| DELETE | `/api/specialties/:id` | admin | Xoá. Bị chặn nếu còn bác sĩ |

**Bác sĩ**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/doctors` | Công khai | Danh sách, lọc bằng `?specialty=` |
| GET | `/api/doctors/:id` | Công khai | Chi tiết bác sĩ |
| GET | `/api/doctors/:id/slots?date=` | Công khai | Khung giờ còn trống trong ngày |
| POST | `/api/doctors` | admin | Tạo bác sĩ kèm tài khoản vai trò `doctor` |
| PUT | `/api/doctors/:id` | admin | Sửa hồ sơ bác sĩ |
| DELETE | `/api/doctors/:id` | admin | Xoá. Bị chặn nếu còn lịch hẹn |

**Ca làm việc**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/schedules` | doctor, admin | Danh sách ca làm việc |
| POST | `/api/schedules` | doctor, admin | Thêm ca làm việc |
| PUT | `/api/schedules/:id` | doctor, admin | Sửa ca làm việc |
| DELETE | `/api/schedules/:id` | doctor, admin | Xoá ca làm việc |

**Đặt lịch (phía bệnh nhân)**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/appointments` | patient | Đặt lịch. Khung giờ đã có người đặt bị từ chối |
| GET | `/api/appointments/my` | patient | Lịch hẹn của mình |
| GET | `/api/appointments/:id` | patient, doctor, admin | Chi tiết một lịch hẹn |
| PUT | `/api/appointments/:id` | patient | Sửa lý do hoặc đổi giờ khi lịch còn chờ xác nhận |
| PATCH | `/api/appointments/:id/cancel` | patient, admin | Huỷ lịch hẹn |
| DELETE | `/api/appointments/:id` | patient, admin | Xoá lịch hẹn |

**Lịch hẹn (phía bác sĩ và quản trị)**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/appointments/doctor` | doctor | Lịch hẹn gửi đến bác sĩ đang đăng nhập, lọc theo ngày và trạng thái |
| GET | `/api/appointments` | admin | Toàn bộ lịch hẹn, lọc và phân trang |
| PATCH | `/api/appointments/:id/status` | doctor, admin | Xác nhận, hoàn thành lịch hẹn |

**Thống kê và kiểm tra hệ thống**

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/stats` | admin | Số liệu tổng quan: bác sĩ, bệnh nhân, lịch theo trạng thái |
| GET | `/api/health` | Công khai | Kiểm tra server đang chạy |

Chi tiết từng API, dữ liệu gửi lên và mã trạng thái xem trong `docs/api-specialty-doctor.md` và `docs/api-booking.md`.

## 11. Bảo mật và phân quyền

- Mật khẩu được băm bằng bcrypt trước khi lưu, không bao giờ trả về trong API.
- Đăng nhập trả về JWT có thời hạn. Middleware `auth` kiểm tra token, middleware `authorize(...roles)` kiểm tra vai trò.
- Phân quyền được kiểm tra ở backend, không chỉ ở giao diện. Trang frontend chỉ chặn hiển thị, không thay thế kiểm tra phía server.
- Dữ liệu đầu vào được kiểm tra bằng express-validator. Dữ liệu sai trả về 400 kèm danh sách lỗi.
- Tham số lọc được ép kiểu chuỗi, chặn tấn công NoSQL injection (ví dụ `?specialty[$ne]=`).
- CORS chỉ cho phép các địa chỉ có trong `CLIENT_URL`.
- API công khai của bác sĩ không trả email hay số điện thoại.

## 12. Kiểm thử

Repo hiện chưa có bộ kiểm thử tự động. Nhóm kiểm thử thủ công theo các kịch bản sau.

**Phân quyền**
- Gọi API quản trị không có token: trả 401.
- Bệnh nhân gọi API quản trị: trả 403.
- Tạo chuyên khoa hoặc bác sĩ trùng tên, trùng email: trả 409.
- Gửi dữ liệu sai (tên trống, email không hợp lệ): trả 400.

**Luồng nghiệp vụ**
- Admin tạo bác sĩ, bác sĩ đăng nhập được và thấy ca làm việc của mình.
- Bệnh nhân đặt lịch, lịch hiện trong `/patient/lich-hen`, bác sĩ thấy lịch trong `/doctor/lich-hen`.
- Hai bệnh nhân đặt cùng một khung giờ: người đặt sau bị từ chối.
- Bác sĩ xác nhận lịch hẹn: trạng thái đổi.
- Xoá bác sĩ hoặc chuyên khoa đang có dữ liệu liên quan: bị chặn.

**Giao diện**
- Trang công khai, lọc và tìm kiếm hoạt động đúng.
- Không có lỗi đỏ trong F12 → Console.

Các script kiểm thử HTTP đã dùng trong quá trình phát triển chưa đưa vào repo.

## 13. Triển khai

| Thành phần | Nền tảng | Cấu hình |
|---|---|---|
| Frontend | Vercel | `frontend/vercel.json` (rewrite cho React Router). Biến `VITE_API_URL` trỏ tới API online |
| Backend | Render (gói miễn phí) | `render.yaml`. Biến `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` |
| Cơ sở dữ liệu | MongoDB Atlas | Chuỗi kết nối lưu trong biến môi trường của Render |

Lưu ý:
- Gói miễn phí của Render có thể ngủ khi không có truy cập. Yêu cầu đầu tiên có thể chậm vài chục giây.
- Dữ liệu trên bản online và dữ liệu trên máy là hai database riêng biệt.

## 14. Quy trình làm việc nhóm

- Nhánh `main` được bảo vệ: không push trực tiếp. Mọi thay đổi đi qua Pull Request, người xem đọc và bấm Approve trước khi merge.
- Mỗi chức năng làm trên một nhánh tạo từ `main` mới nhất, tên nhánh theo bảng phân công.
- Commit rõ nghĩa, chia theo từng phần việc.
- Cặp xem code chéo: A ↔ B, C ↔ D.
- Đã có 150 commit và 36 PR merge trên `main` (xem mục 3).

## 15. Hạn chế và hướng phát triển

- Chưa có kiểm thử tự động. Hướng phát triển: viết test cho API phân quyền và luồng đặt lịch.
- Form quản trị bác sĩ chưa có ô chọn ảnh. Ảnh bác sĩ hiện gắn qua trường `avatarUrl`. Hướng phát triển: thêm ô tải ảnh trong form.
- Chưa có gửi email hoặc SMS nhắc lịch hẹn.
- Chưa có thanh toán trực tuyến.
- Gói miễn phí của Render làm yêu cầu đầu tiên chậm.

## 16. Nguồn dữ liệu và tài liệu

- Tên bác sĩ, số điện thoại và email trong dữ liệu mẫu là thông tin **giả**, chỉ dùng cho đồ án, không phải bác sĩ thật.
- Ảnh bác sĩ mẫu lấy từ Pexels, dùng theo giấy phép Pexels. Chi tiết nguồn ảnh xem `docs/nguon-anh-va-thong-tin-bac-si.md`.
- Tài liệu API: `docs/api-specialty-doctor.md` và `docs/api-booking.md`.