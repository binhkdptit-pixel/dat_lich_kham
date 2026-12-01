# dat_lich_kham

Web đặt lịch khám bệnh.

- `frontend/`: React + TypeScript (Vite) - 3 khu vực: `/admin`, `/doctor`, `/patient` - chạy ở http://localhost:5173
- `backend/`: Node.js + Express + TypeScript + MongoDB (Mongoose) - chạy ở http://localhost:5000

## Chạy dự án

Mở 2 terminal trong VS Code:

```bash
# Terminal 1 - Backend
cd backend
cp .env.example .env     # (Windows: copy .env.example .env)
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
cp .env.example .env
npm install
npm run dev
```

Kiểm tra: mở http://localhost:5173 -> trang chủ sẽ hiện trạng thái kết nối API.


## Chuyên khoa và bác sĩ

Người phụ trách: B (H.anh). Nhánh: `feature/specialties`, `feature/doctors`, `feature/shared-components`.

### Mô tả

- **Chuyên khoa:** admin thêm, sửa, xoá chuyên khoa. Không xoá được chuyên khoa còn bác sĩ.
- **Bác sĩ:** admin tạo bác sĩ kèm tài khoản đăng nhập (vai trò `doctor`), sửa, xoá. Không xoá được bác sĩ còn lịch hẹn.
- **Trang công khai:** trang chủ, danh sách bác sĩ có lọc theo chuyên khoa, chi tiết bác sĩ.
- **Thành phần dùng chung:** bảng có phân trang, hộp thoại xác nhận, thông báo toast, trạng thái tải và rỗng, nhãn trạng thái lịch hẹn theo màu.

### API

Chi tiết xem `docs/api-specialty-doctor.md`.

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/api/specialties` | Công khai |
| POST | `/api/specialties` | Admin |
| PUT | `/api/specialties/:id` | Admin |
| DELETE | `/api/specialties/:id` | Admin |
| GET | `/api/doctors` | Công khai |
| GET | `/api/doctors/:id` | Công khai |
| POST | `/api/doctors` | Admin |
| PUT | `/api/doctors/:id` | Admin |
| DELETE | `/api/doctors/:id` | Admin |

### Màn hình

- Trang chủ: `/`
- Danh sách bác sĩ: `/bac-si`
- Chi tiết bác sĩ: `/bac-si/:id`
- Admin quản lý chuyên khoa: `/admin/chuyen-khoa`
- Admin quản lý bác sĩ: `/admin/bac-si`

### Ảnh chụp

(Sẽ bổ sung sau khi chụp màn hình.)