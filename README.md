# Đặt lịch khám bệnh — Bệnh viện Quốc tế DAB (dat_lich_kham)

Đồ án môn Lập trình web, **Nhóm 8**. Hệ thống web giúp bệnh nhân tìm bác sĩ theo chuyên khoa và đặt lịch khám theo khung giờ còn trống. Bác sĩ quản lý ca làm việc và xác nhận lịch hẹn. Quản trị viên quản lý chuyên khoa, bác sĩ, người dùng, lịch hẹn và xem thống kê.

**Bản đang triển khai**
- Giao diện: https://dat-lich-kham-eight.vercel.app
- API: https://dat-lich-kham-bpn1.onrender.com/api (kiểm tra nhanh: `/api/health`)

> Gói miễn phí của Render sẽ ngủ sau khoảng 15 phút không có truy cập. Lần truy cập đầu có thể chờ 30–60 giây.

Cập nhật lần cuối: 06/12/2026, đối chiếu với nhánh `main` và lịch sử commit.

## Mục lục

1. [Tính năng đã triển khai](#1-tính-năng-đã-triển-khai)
2. [Thành viên và phân công](#2-thành-viên-và-phân-công)
3. [Lịch sử phát triển](#3-lịch-sử-phát-triển)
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
15. [Việc còn lại và hạn chế](#15-việc-còn-lại-và-hạn-chế)
16. [Nguồn dữ liệu và tài liệu](#16-nguồn-dữ-liệu-và-tài-liệu)

---

## 1. Tính năng đã triển khai

### 1.1 Theo vai trò

| Vai trò | Chức năng |
|---|---|
| Khách (chưa đăng nhập) | Xem trang chủ, đội ngũ bác sĩ, chi tiết bác sĩ, menu chuyên khoa và các trang thông tin. Đăng ký, đăng nhập. Khi bấm đặt lịch sẽ được mời đăng nhập. |
| Bệnh nhân | Đặt lịch khám (chọn chuyên khoa, bác sĩ, ngày, khung giờ còn trống, lý do khám tuỳ chọn). Xem lịch của mình, xem chi tiết, đổi giờ, huỷ hoặc xoá lịch. Cập nhật hồ sơ và đổi mật khẩu. |
| Bác sĩ | Quản lý ca làm việc (thêm, sửa, xoá, không trùng ca). Xem lịch hẹn gửi đến mình. Xác nhận và đánh dấu hoàn thành lịch. Cập nhật hồ sơ và đổi mật khẩu. |
| Quản trị viên | Tổng quan và thống kê. Quản lý chuyên khoa, bác sĩ (tạo kèm tài khoản, thêm ảnh), người dùng (sửa, đổi vai trò, khoá tài khoản), lịch hẹn (đổi trạng thái). |

### 1.2 Trang công khai

| Trang | Đường dẫn | Nội dung chính | Nguồn dữ liệu |
|---|---|---|---|
| Trang chủ | `/` | Giới thiệu, thanh tìm bác sĩ theo tên (có gợi ý), chip chuyên khoa, chuyên khoa nổi bật, nút đặt lịch | API |
| Đội ngũ bác sĩ | `/bac-si` | Tìm theo tên, lọc theo chuyên khoa kèm số bác sĩ, thẻ bác sĩ có ảnh, nút Xem hồ sơ và Đặt lịch. Bộ lọc được lưu trên URL | API |
| Chi tiết bác sĩ | `/bac-si/:id` | Ảnh (hoặc chữ cái đại diện), số năm kinh nghiệm, giới thiệu, bác sĩ cùng chuyên khoa | API |
| Menu Chuyên khoa | thanh trên | Nhóm chuyên khoa, ô tìm, thẻ chuyên khoa, khung chi tiết. Trên điện thoại hiện dạng danh sách | API. Nhóm suy ra từ tên chuyên khoa |
| Giới thiệu | `/gioi-thieu` | Câu chuyện, giá trị cốt lõi, quy trình khám 4 bước, cơ sở vật chất, đội ngũ, cam kết | Nội dung trong mã. Số bác sĩ và chuyên khoa lấy từ API |
| Dịch vụ y tế | `/dich-vu` | Sáu dịch vụ mẫu, lọc theo nhóm, xem chuẩn bị trước khi khám | Nội dung trong mã |
| Cẩm nang sức khoẻ | `/song-khoe` | Bài nổi bật, lọc theo chủ đề, đọc tiếp, đọc nhiều nhất | Nội dung trong mã |
| Hỏi đáp chuyên gia | `/hoi-dap` | Câu hỏi đã trả lời (có cờ `SHOW_SAMPLE` để bật/tắt nội dung mẫu), lọc theo chuyên khoa, form gửi câu hỏi | Nội dung trong mã. Form mở ứng dụng email |
| Tin tức | `/tin-tuc` | Tin y tế mới nhất có ngày đăng và nguồn, lọc theo chủ đề, khuyến cáo chung | Nội dung trong mã |
| Hỗ trợ khách hàng | `/ho-tro` | Ô tìm câu hỏi, bốn chủ đề, câu hỏi thường gặp, thông tin liên hệ, form yêu cầu hỗ trợ | Nội dung trong mã. Form mở ứng dụng email |
| Liên hệ | `/lien-he` | Thẻ hotline, cấp cứu 115, email, Zalo. Địa chỉ, giờ làm việc, nút chỉ đường, form lời nhắn | Cấu hình chung `config/contact.ts`. Form mở ứng dụng email |
| Đăng nhập, đăng ký | `/dang-nhap`, `/dang-ky` | Đăng ký chỉ dành cho bệnh nhân. Số điện thoại bắt buộc và đúng định dạng | API |

### 1.3 Khu vực theo vai trò

- Mỗi khu vực (`/patient`, `/doctor`, `/admin`) có thanh trên với nút **Trang chủ** và menu tài khoản (Hồ sơ của tôi, Trang chủ, Đăng xuất).
- Trang **Hồ sơ của tôi** có thẻ tóm tắt và hai tab: Thông tin cá nhân, Bảo mật.
- Đường dẫn `/ho-so` chung tự chuyển về hồ sơ trong khu vực của vai trò đang đăng nhập.

### 1.4 Thương hiệu và giao diện

- Tên thương hiệu: **Bệnh viện Quốc tế DAB**, khẩu hiệu "Chăm sóc sức khoẻ tận tâm". Logo DAB là component `BrandLogo` và file `public/logo-dab.svg`.
- Thanh trên có bản điện thoại (menu ba gạch). Menu thả xuống chỉ mở khi di chuột bằng chuột, không bị đóng ngay khi chạm trên điện thoại.
- Nút chat Zalo cố định ở góc dưới bên phải.
- Hiệu ứng cuộn và nhịp tim trên trang chủ.

---

## 2. Thành viên và phân công

**A - Không Đức Bình**. Phân công theo bảng của nhóm. Mỗi người được review bởi người được ghép cặp: A ↔ B, C ↔ D.

Ghi chú về tên trên Git: tài khoản commit `Khong Duc Binh` là A. `Hoang Anh` là B (tài khoản GitHub `hoanganhtn207-prog` dùng để merge). `Tiến Đạt` và `TienDat_07` là C. `NguyenXuanAn07` là D.

| Thành viên | MSSV | Phạm vi đã triển khai (theo commit) | Phụ trách tiếp (đề xuất) | Review |
|---|---|---|---|---|
| **A - Không Đức Bình** | B25DCCC034 | Xác thực (đăng ký, đăng nhập, hồ sơ, đổi mật khẩu, phân quyền). Quản lý người dùng. Layout công khai và khu vực theo vai trò. Menu tài khoản, menu Chuyên khoa, hộp thoại đặt lịch. Trang Hồ sơ, Giới thiệu, Dịch vụ, Cẩm nang, Hỗ trợ, Hỏi đáp, Tin tức, Liên hệ. Đổi tên và logo DAB. Cấu hình liên hệ chung. Triển khai Render, Vercel, Atlas. | Thống nhất email và thông tin liên hệ ở mọi trang. Kiểm thử luồng đăng ký, đăng nhập. Cập nhật hướng dẫn triển khai. | B |
| **B - Trần Ngọc Hoàng Anh** (H.anh) | B25DCCC022 | API và trang công khai chuyên khoa, bác sĩ. Tạo bác sĩ kèm tài khoản, sửa, xoá. Trường ảnh bác sĩ (`avatarUrl`). Trang admin quản lý chuyên khoa và bác sĩ. Trang chủ (phiên bản đầu). Trang Đội ngũ bác sĩ và chi tiết bác sĩ. Tài liệu `docs/api-specialty-doctor.md`. | Thêm trường nhóm cho chuyên khoa (thay việc suy nhóm theo tên). Ô tải ảnh bác sĩ. Quản lý nội dung tin tức, dịch vụ, cẩm nang trong database. | A |
| **C - Trần Tiến Đạt** (Nhóm trưởng) | B25DCCC291 | API và giao diện đặt lịch (đặt lịch, lịch của tôi, đổi giờ, huỷ, xoá). Model Appointment và store lịch hẹn. Form đặt lịch nhiều bước. API thống kê và trang Tổng quan admin. Script seed dữ liệu mẫu. Trang chủ và hiệu ứng giao diện. Tài liệu `docs/api-booking.md`. | API lưu câu hỏi Hỏi đáp chuyên gia và yêu cầu hỗ trợ, thay việc mở email. Cập nhật tài liệu đặt lịch. | D |
| **D - Nguyễn Xuân An** (An) | B25DCCC004 | API và trang quản lý ca làm việc của bác sĩ (thêm, sửa, xoá, không trùng ca). Quản lý lịch hẹn (bác sĩ xác nhận, hoàn thành; admin đổi trạng thái). Khung giờ trống và giờ làm việc. Giao diện đặt lịch responsive. Lý do khám tuỳ chọn. | Kiểm thử responsive trên điện thoại cho khu vực bác sĩ và bệnh nhân. Kiểm thử API bằng `backend/requests.http` hoặc Postman. | C |

**Việc chung cả nhóm
- Điền thông tin thật: địa chỉ, hotline, email, giờ làm việc, năm thành lập. Người phụ trách: Bình, H.Anh (phối hợp với quản trị bệnh viện).
- Bác sĩ duyệt nội dung chuyên môn: cẩm nang, dịch vụ, câu trả lời hỏi đáp. Người phụ trách: Bình, T.Đạt (phối hợp với các bác sĩ).
- Kiểm tra giấy phép khi dùng tên "Bệnh viện" và nhãn hiệu DAB. Người phụ trách: An.

---

## 3. Lịch sử phát triển

Số liệu tính trên nhánh `main` đến 06/12/2026:
- Tổng cộng **174 commit**: 107 commit thường và 67 commit merge.
- Đã merge **47 pull request**.

| Tên commit | Thành viên | Commit thường | Thời gian commit |
|---|---|---|---|
| Khong Duc Binh | A | 44 | 08/11 – 06/12/2026 |
| Hoang | B | 21 | 19/11 – 06/12/2026 |
| Tiến Đạt + TienDat_07 | C | 27 (18 + 9) | 22/11 – 04/12/2026 |
| NguyenXuanAn07 | D | 15 | 21/11 – 03/12/2026 |

**Các giai đoạn chính (khoảng thời gian theo commit):**

1. **Từ 08/11 đến 21/11: nền tảng.** Xác thực và phân quyền, quản lý người dùng, API chuyên khoa và bác sĩ, khung đặt lịch ban đầu, ca làm việc và lịch hẹn bước đầu.
2. **Từ 21/11 đến 04/12: nghiệp vụ.** API đặt lịch, store lịch hẹn, form đặt lịch nhiều bước, khung giờ trống, API thống kê, script seed dữ liệu mẫu, các trang admin (chuyên khoa, bác sĩ, tổng quan), trang công khai bác sĩ.
3. **Từ 28/11 đến 05/12: triển khai và giao diện.** Ảnh bác sĩ, trang chủ, hiệu ứng, sửa lỗi triển khai (lỗi import JWT, cấu hình gói Render). Đồng bộ thanh trên, menu tài khoản, trang Hồ sơ, trang chi tiết bác sĩ.
4. **Từ 05/12 đến 06/12: hoàn thiện giao diện công khai.** Menu Chuyên khoa, hộp thoại đăng nhập khi đặt lịch, các trang Giới thiệu, Dịch vụ, Cẩm nang, Hỗ trợ, Hỏi đáp, Tin tức, Liên hệ. Đổi tên thương hiệu và logo DAB. Thanh tìm kiếm trang chủ. Trang Đội ngũ bác sĩ. Khôi phục ô chọn chuyên khoa trong form quản lý bác sĩ (PR #50). Viết lại README.

---

## 4. Công nghệ sử dụng

- **Giao diện:** React, TypeScript, Vite, React Router, Zustand, Axios.
- **Máy chủ:** Node.js 20, Express, TypeScript, Mongoose.
- **Xác thực:** JSON Web Token (jsonwebtoken), mật khẩu băm bằng bcryptjs.
- **Kiểm tra dữ liệu:** express-validator, express-async-errors.
- **Cơ sở dữ liệu:** MongoDB (MongoDB Atlas khi triển khai).
- **Triển khai:** Render (API), Vercel (giao diện).

---

## 5. Cấu trúc thư mục

```
dat_lich_kham/
├── README.md
├── render.yaml                 # cấu hình Render cho API
├── docs/                       # tài liệu API và nguồn ảnh
├── backend/
│   ├── requests.http           # mẫu gọi API
│   ├── HUONG_DAN_API.txt
│   ├── scripts/create-token.cjs
│   └── src/
│       ├── server.ts, app.ts
│       ├── config/             # kết nối MongoDB
│       ├── models/             # User, Specialty, Doctor, Schedule, Appointment
│       ├── routes/             # định nghĩa đường dẫn và quyền
│       ├── controllers/        # xử lý nghiệp vụ
│       ├── validators/         # kiểm tra dữ liệu đầu vào (express-validator)
│       ├── middlewares/        # auth, authorize, xử lý lỗi
│       ├── services/, utils/   # hàm dùng chung (lịch, khung giờ)
│       └── seed/seed.ts        # dữ liệu mẫu
└── frontend/
    ├── vercel.json             # chuyển mọi đường dẫn về index.html
    ├── public/                 # ảnh, logo DAB
    └── src/
        ├── App.tsx             # khai báo route
        ├── api/                # axios và gọi API
        ├── context/            # đăng nhập (AuthContext)
        ├── stores/, store/     # Zustand: bác sĩ, chuyên khoa, lịch hẹn
        ├── layouts/            # PublicLayout, SpecialtyMega, ZaloChat, layout khu vực
        ├── components/         # BrandLogo, HeroSearch, AccountMenu, SidebarLayout, booking/, shared/
        ├── config/contact.ts   # thông tin liên hệ dùng chung
        ├── routes/             # ProtectedRoute, BookingRoute, ProfileRedirect
        ├── pages/
        │   ├── Home.tsx, home.css
        │   ├── auth/, doctors/, info/   # info: Giới thiệu, Dịch vụ, Cẩm nang, Hỗ trợ, Hỏi đáp, Tin tức, Liên hệ
        │   ├── admin/, doctor/, patient/
        └── utils/, types/
```

---

## 6. Cơ sở dữ liệu

| Collection | Nội dung | Ghi chú |
|---|---|---|
| `users` | Tài khoản (họ tên, email, số điện thoại, mật khẩu băm, vai trò, trạng thái) | Email duy nhất. Vai trò: `patient`, `doctor`, `admin` |
| `specialties` | Chuyên khoa (tên, mô tả) | Tên duy nhất, không phân biệt hoa thường |
| `doctors` | Hồ sơ bác sĩ (tài khoản, chuyên khoa, số năm kinh nghiệm, mô tả, `avatarUrl`) | Mỗi bác sĩ gắn một tài khoản `doctor` |
| `schedules` | Ca làm việc của bác sĩ (ngày, giờ bắt đầu, giờ kết thúc) | Kiểm tra trùng ca trong API |
| `appointments` | Lịch hẹn (bệnh nhân, bác sĩ, ngày, khung giờ, lý do, trạng thái, kết quả) | Chỉ mục duy nhất theo (bác sĩ, ngày, giờ) với các trạng thái chưa huỷ, chống đặt trùng khung giờ |

Trạng thái lịch hẹn: `pending` (chờ xác nhận), `confirmed` (đã xác nhận), `completed` (đã hoàn thành), `cancelled` (đã huỷ).

---

## 7. Cài đặt và chạy dự án

### 7.1 Yêu cầu

- Node.js 20 trở lên và npm.
- MongoDB chạy local (ví dụ `mongodb://127.0.0.1:27017`) hoặc một cluster MongoDB Atlas.
- Git (hoặc tải mã nguồn dạng ZIP).

### 7.2 Lấy mã nguồn

```powershell
git clone https://github.com/binhkdptit-pixel/dat_lich_kham.git
cd dat_lich_kham
git checkout main
git pull
```

Không có Git: tải ZIP từ GitHub (nút **Code → Download ZIP**) rồi giải nén. Khi đó không có lịch sử commit, nên không thể `git pull`.

### 7.3 Chạy backend

```powershell
cd backend
npm install
copy .env.example .env      # rồi sửa các giá trị trong .env
npm run dev                 # chạy tại http://localhost:5000
```

Kiểm tra: mở `http://localhost:5000/api/health`, kết quả là `{"status":"ok"}`.

Nạp dữ liệu mẫu (chỉ dùng khi phát triển, xem mục 9):

```powershell
npm run seed
```

### 7.4 Chạy frontend

```powershell
cd ..\frontend
npm install
npm run dev                 # chạy tại http://localhost:5173
```

Nếu không đặt `VITE_API_URL`, giao diện gọi API tại `http://localhost:5000/api`.

### 7.5 Kiểm tra nhanh

1. Mở `http://localhost:5173`. Trang chủ hiện chuyên khoa và bác sĩ từ dữ liệu mẫu.
2. Vào `/bac-si`, chọn một chuyên khoa, kiểm tra danh sách lọc đúng.
3. Đăng nhập bằng tài khoản bệnh nhân mẫu, vào `/patient`, thử đặt lịch.

---

## 8. Biến môi trường

**Backend** (`backend/.env`, mẫu ở `backend/.env.example`):

| Biến | Ví dụ | Ý nghĩa |
|---|---|---|
| `PORT` | `5000` | Cổng chạy API |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/dat_lich_kham` | Chuỗi kết nối MongoDB |
| `CLIENT_URL` | `http://localhost:5173` | Địa chỉ giao diện được phép gọi API (CORS). Có thể nhiều địa chỉ, cách nhau bằng dấu phẩy |
| `JWT_SECRET` | chuỗi ngẫu nhiên dài | Khoá ký token. Khi triển khai nên dùng giá trị ngẫu nhiên, không dùng chung với máy khác |
| `JWT_EXPIRES_IN` | `7d` | Thời hạn token |
| `SEED_FORCE` | `1` | Chỉ cần khi nạp dữ liệu mẫu vào MongoDB Atlas (xem mục 9) |

**Frontend** (`frontend/.env`, mẫu ở `frontend/.env.example`):

| Biến | Ví dụ | Ý nghĩa |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Địa chỉ API. Khi triển khai, đặt là địa chỉ API trên Render |

Không commit file `.env` lên Git. File này đã được khai báo trong `.gitignore`.

---

## 9. Dữ liệu mẫu và tài khoản kiểm thử

Lệnh `npm run seed` **xoá dữ liệu cũ** trong năm collection (`users`, `specialties`, `doctors`, `schedules`, `appointments`) rồi tạo lại dữ liệu mẫu. Chỉ chạy trên máy phát triển.

Nếu `MONGO_URI` là địa chỉ Atlas (`mongodb+srv://`), lệnh sẽ từ chối chạy trừ khi đặt `SEED_FORCE=1`.

Dữ liệu mẫu gồm:
- 1 quản trị viên: `admin@test.com`
- 3 bệnh nhân: `benhnhan1@test.com`, `benhnhan2@test.com`, `benhnhan3@test.com`
- 3 bác sĩ: `bacsi1@test.com`, `bacsi2@test.com`, `bacsi3@test.com`

Mật khẩu chung của các tài khoản mẫu do nhóm gửi riêng, không ghi trong README này. Tên bác sĩ, số điện thoại và email trong dữ liệu mẫu là thông tin giả, chỉ dùng cho đồ án.

---

## 10. Các API

Địa chỉ gốc: `/api`. Lỗi trả về dạng `{ "message": "..." }`. Lỗi kiểm tra dữ liệu có thêm `errors` theo từng trường. Chi tiết từng API xem trong `docs/`.

| Nhóm | Phương thức và đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| Sức khoẻ | `GET /health` | Công khai | Kiểm tra API hoạt động |
| Xác thực | `POST /auth/register` | Công khai | Đăng ký bệnh nhân |
| | `POST /auth/login` | Công khai | Đăng nhập, trả về token |
| | `GET /auth/me` | Đã đăng nhập | Thông tin tài khoản hiện tại |
| | `PUT /auth/me` | Đã đăng nhập | Cập nhật hồ sơ hoặc đổi mật khẩu |
| Người dùng | `GET /users` | Admin | Danh sách, có phân trang và lọc |
| | `POST /users` | Admin | Tạo người dùng (bệnh nhân hoặc admin) |
| | `PUT /users/:id` | Admin | Sửa thông tin, đổi vai trò, khoá tài khoản |
| | `DELETE /users/:id` | Admin | Xoá người dùng (không xoá được khi còn lịch hẹn) |
| Chuyên khoa | `GET /specialties` | Công khai | Danh sách chuyên khoa |
| | `POST /specialties` | Admin | Thêm chuyên khoa |
| | `PUT /specialties/:id` | Admin | Sửa chuyên khoa |
| | `DELETE /specialties/:id` | Admin | Xoá (không xoá được khi còn bác sĩ) |
| Bác sĩ | `GET /doctors` | Công khai | Danh sách, lọc bằng `?specialty=<id>` |
| | `GET /doctors/:id` | Công khai | Chi tiết bác sĩ |
| | `GET /doctors/:id/slots` | Công khai | Khung giờ trống theo ngày |
| | `POST /doctors` | Admin | Tạo bác sĩ kèm tài khoản |
| | `PUT /doctors/:id` | Admin | Sửa hồ sơ, chuyên khoa, ảnh |
| | `DELETE /doctors/:id` | Admin | Xoá bác sĩ |
| Ca làm việc | `GET /schedules` | Bác sĩ, admin | Danh sách ca làm việc |
| | `POST /schedules` | Bác sĩ, admin | Thêm ca làm việc (kiểm tra trùng) |
| | `PUT /schedules/:id` | Bác sĩ, admin | Sửa ca làm việc |
| | `DELETE /schedules/:id` | Bác sĩ, admin | Xoá ca làm việc |
| Lịch hẹn (bệnh nhân) | `POST /appointments` | Bệnh nhân | Đặt lịch |
| | `GET /appointments/my` | Bệnh nhân | Lịch của tôi |
| | `GET /appointments/:id` | Bệnh nhân, bác sĩ, admin | Chi tiết một lịch |
| | `PUT /appointments/:id` | Bệnh nhân | Đổi ngày hoặc giờ |
| | `PATCH /appointments/:id/cancel` | Bệnh nhân, admin | Huỷ lịch |
| | `DELETE /appointments/:id` | Bệnh nhân, admin | Xoá lịch đã huỷ |
| Lịch hẹn (bác sĩ, admin) | `GET /appointments/doctor` | Bác sĩ | Lịch hẹn gửi đến bác sĩ |
| | `GET /appointments` | Admin | Tất cả lịch hẹn, có phân trang |
| | `PATCH /appointments/:id/status` | Bác sĩ, admin | Xác nhận, hoàn thành. Chỉ hoàn thành sau giờ khám |
| Thống kê | `GET /stats` | Admin | Số bác sĩ, bệnh nhân, lịch hẹn theo trạng thái, lịch hôm nay |

---

## 11. Bảo mật và phân quyền

- Mật khẩu được băm bằng bcrypt. API không trả về mật khẩu.
- Token JWT được lưu trong `localStorage` của trình duyệt. Khi token hết hạn hoặc không hợp lệ, giao diện tự đăng xuất.
- Mỗi route được bảo vệ bằng hai lớp: `auth` (kiểm tra token) và `authorize(...)` (kiểm tra vai trò). Một số nhóm route áp dụng quyền cho cả nhóm qua `router.use`.
- Giao diện có `ProtectedRoute` cho từng khu vực theo vai trò, và `BookingRoute` cho khu vực đặt lịch.
- Dữ liệu đầu vào được kiểm tra bằng express-validator. Số điện thoại phải đúng định dạng Việt Nam (10 số bắt đầu bằng 0, hoặc `+84` và 9 số).
- Liên kết ảnh bác sĩ chỉ chấp nhận `http://` hoặc `https://`, tối đa 300 ký tự.
- Không commit file `.env`. Khi triển khai, `JWT_SECRET` nên đặt là giá trị ngẫu nhiên.

---

## 12. Kiểm thử

Hiện chưa có bộ kiểm thử tự động. Các kiểm tra đang làm:
- Build được cả hai phần: `npm run build` trong `backend` và `frontend`.
- Gọi API thủ công bằng `backend/requests.http`, kiểm tra cả trường hợp đúng và sai quyền.
- Kiểm tra giao diện thủ công trên máy tính và điện thoại theo kịch bản trong mục 1.5.
- Các luồng cần kiểm tra trước khi nộp: đăng ký, đăng nhập, đặt lịch, đổi giờ, huỷ lịch, xác nhận và hoàn thành lịch, thêm bác sĩ kèm ảnh, tìm kiếm và lọc bác sĩ.

Hướng phát triển: viết test tự động cho API phân quyền và luồng đặt lịch.

---

## 13. Triển khai

Đã triển khai ở ba nơi:

1. **MongoDB Atlas**: cluster miễn phí (M0), người dùng riêng cho ứng dụng, cho phép truy cập từ mọi địa chỉ IP nhưng vẫn yêu cầu tài khoản. Chuỗi kết nối đặt vào biến `MONGO_URI` trên Render.
2. **Render (API)**: tạo từ `render.yaml` ở thư mục gốc. Thư mục gốc của dịch vụ là `backend`, gói `free`, kiểm tra sức khoẻ tại `/api/health`. Các biến `MONGO_URI`, `CLIENT_URL` nhập tay, `JWT_SECRET` được tạo ngẫu nhiên, `NODE_VERSION=20`, `JWT_EXPIRES_IN=7d`.
3. **Vercel (giao diện)**: thư mục gốc là `frontend`, biến `VITE_API_URL` trỏ đến địa chỉ API trên Render. `frontend/vercel.json` chuyển mọi đường dẫn về `index.html` để các trang con hoạt động khi tải lại.

Sau khi merge vào `main`, Render và Vercel tự deploy lại. Cần kiểm tra lại `CLIENT_URL` trên Render khi đổi địa chỉ giao diện.

Lưu ý: gói miễn phí của MongoDB Atlas không có sao lưu tự động. Gói miễn phí của Render sẽ ngủ khi không có truy cập.

---

## 14. Quy trình làm việc nhóm

- Nhánh `main` không được đẩy trực tiếp. Mọi thay đổi đi qua Pull Request và cần một người khác review trước khi merge.
- Mỗi việc làm trên một nhánh tạo từ `main` mới nhất. Tên nhánh theo tiền tố: `feature/` (chức năng), `ui/` (giao diện), `fix/` (sửa lỗi), `docs/` (tài liệu), `chore/` (việc phụ).
- Commit viết bằng tiếng Việt, mô tả rõ thay đổi, chia theo từng phần việc.
- Trước khi mở PR: `git pull` từ `main`, chạy `npm run build`, kiểm tra lại trên máy tính và điện thoại.
- Người review: A ↔ B, C ↔ D (xem mục 2).
- Không sửa file của người khác khi chưa báo trước trong nhóm. Các file dùng chung như `App.tsx`, `PublicLayout.tsx` cần báo trước khi sửa.

---

## 15. Việc còn lại và hạn chế

| Việc | Phụ trách đề xuất | Trạng thái |
|---|---|---|
| Lưu câu hỏi Hỏi đáp chuyên gia, yêu cầu hỗ trợ và lời nhắn liên hệ vào hệ thống, thay việc mở email | C | Chưa làm. Hiện các form mở ứng dụng email |
| Đưa tin tức, dịch vụ, cẩm nang vào database và trang quản trị | B | Chưa làm. Hiện nội dung nằm trong mã |
| Thêm trường nhóm cho chuyên khoa, thay việc suy nhóm theo tên | B | Chưa làm |
| Ô tải ảnh bác sĩ (hiện chỉ dán liên kết) | B | Chưa làm |
| Thống nhất email và thông tin liên hệ ở mọi trang. Hiện thanh trên, chân trang và trang Hỗ trợ còn khai báo riêng | A | Chưa làm. Trang Liên hệ đã dùng `config/contact.ts` |
| Kiểm thử responsive và API | D | Đang làm một phần |
| Điền thông tin thật: địa chỉ, hotline, giờ làm việc, năm thành lập | A và quản trị bệnh viện | Chưa có. Đang là chữ giữ chỗ |
| Duyệt nội dung chuyên môn | B và các bác sĩ | Chưa làm. Nội dung hiện là mẫu |
| Kiểm tra giấy phép khi dùng tên "Bệnh viện" và nhãn hiệu DAB | A | Chưa làm |
| Đặt `SHOW_SAMPLE = false` trong trang Hỏi đáp trước khi công bố | A | Chưa làm |

Hạn chế hiện tại:
- Chưa có gửi email hoặc SMS nhắc lịch hẹn.
- Chưa có thanh toán trực tuyến.
- Chưa có test tự động.
- Gói miễn phí của Render làm yêu cầu đầu tiên chậm.

---

## 16. Nguồn dữ liệu và tài liệu

- Tên bác sĩ, số điện thoại và email trong dữ liệu mẫu là **thông tin giả**, chỉ dùng cho đồ án. Không phải bác sĩ thật.
- Ảnh bác sĩ mẫu lấy từ Pexels, theo giấy phép của Pexels. Chi tiết xem `docs/nguon-anh-va-thong-tin-bac-si.md`.
- Tin tức trên trang Tin tức được tổng hợp từ báo chí và thông báo của Bộ Y tế, WHO. Mỗi tin ghi ngày đăng và nguồn. Trước khi công bố cần kiểm tra lại với nguồn chính thức.
- Nội dung cẩm nang, dịch vụ, hỏi đáp là nội dung tham khảo, cần bác sĩ duyệt. Không sao chép nội dung từ website khác.
- Tài liệu: `docs/api-specialty-doctor.md` (B), `docs/api-booking.md` (C), `docs/nguon-anh-va-thong-tin-bac-si.md`, `backend/HUONG_DAN_API.txt`, `backend/requests.http`.