# API chuyên khoa và bác sĩ

Người phụ trách: B (H.anh). Khi chạy local, địa chỉ gốc là `http://localhost:5000/api`.

## Quy ước chung

- Dữ liệu gửi và nhận đều là JSON.
- API có quyền **admin** cần header `Authorization: Bearer <token>`. Lấy token từ `POST /api/auth/login`.
- Lỗi trả về dạng:
  ```json
  { "message": "Không tìm thấy chuyên khoa" }
  ```
  Lỗi kiểm tra dữ liệu (400) có thêm mảng `errors`:
  ```json
  { "message": "Dữ liệu không hợp lệ", "errors": [{ "field": "name", "message": "Tên chuyên khoa không được để trống" }] }
  ```
- Mã trạng thái:
  - 200: thành công
  - 201: tạo mới thành công
  - 400: dữ liệu sai
  - 401: chưa đăng nhập hoặc token sai
  - 403: không đủ quyền (không phải admin)
  - 404: không tìm thấy
  - 409: trùng dữ liệu, hoặc đang bị ràng buộc nên không thực hiện được

## Chuyên khoa (Specialty)

Collection `specialties`: `name` (duy nhất, không phân biệt hoa thường, tối đa 100 ký tự), `description` (tối đa 1000 ký tự).

### GET /api/specialties
- Quyền: công khai
- 200: mảng chuyên khoa, sắp xếp theo tên
  ```json
  [{ "_id": "65d...", "name": "Nội khoa", "description": "Khám tổng quát" }]
  ```

### POST /api/specialties
- Quyền: admin
- Gửi: `name` (bắt buộc), `description` (không bắt buộc)
- 201: chuyên khoa vừa tạo
- 400: thiếu tên hoặc tên quá 100 ký tự
- 409: `Tên chuyên khoa đã tồn tại`

### PUT /api/specialties/:id
- Quyền: admin
- Gửi: `name` và/hoặc `description`. Trường không gửi thì giữ nguyên.
- 200: chuyên khoa sau khi sửa
- 404: `Không tìm thấy chuyên khoa`
- 409: tên trùng với chuyên khoa khác

### DELETE /api/specialties/:id
- Quyền: admin
- 200: `{ "message": "Đã xoá chuyên khoa" }`
- 409: `Không thể xoá: chuyên khoa đang có bác sĩ`. Phải chuyển hoặc xoá bác sĩ trước.
- 404: `Không tìm thấy chuyên khoa`

## Bác sĩ (Doctor)

Collection `doctors`: `user` (trỏ tới User có role `doctor`, duy nhất), `specialty` (trỏ tới Specialty), `experience` (0 đến 60 năm), `description` (tối đa 2000 ký tự). Tên và số điện thoại lưu ở User.

API công khai **không** trả email hay số điện thoại.

Dạng dữ liệu một bác sĩ khi trả về:
```json
{
  "_id": "65f...",
  "user": { "name": "BS An" },
  "specialty": { "_id": "65d...", "name": "Nội khoa" },
  "experience": 8,
  "description": "Nhiều năm kinh nghiệm"
}
```

### GET /api/doctors?specialty=<id>
- Quyền: công khai
- Query `specialty` không bắt buộc. Có thì lọc theo chuyên khoa.
- 200: mảng bác sĩ, mới tạo lên đầu
- 400: `specialty` sai định dạng mã

### GET /api/doctors/:id
- Quyền: công khai
- 200: một bác sĩ
- 400: mã sai định dạng
- 404: `Không tìm thấy bác sĩ`

### POST /api/doctors
- Quyền: admin
- Gửi:
  ```json
  {
    "name": "BS An",
    "email": "bsan@test.vn",
    "password": "123456",
    "phone": "0900000001",
    "specialty": "65d...",
    "experience": 8,
    "description": "Nhiều năm kinh nghiệm"
  }
  ```
- Bắt buộc: `name`, `email`, `password` (tối thiểu 6 ký tự), `specialty`
- Hệ thống tạo tài khoản User có role `doctor` và hồ sơ Doctor trong một lần gọi.
- 201: bác sĩ vừa tạo
- 400: `Chuyên khoa không tồn tại`, hoặc lỗi dữ liệu
- 409: `Email đã được sử dụng`

### PUT /api/doctors/:id
- Quyền: admin
- Gửi: một hoặc nhiều trường `name`, `phone`, `specialty`, `experience`, `description`. Trường không gửi thì giữ nguyên. `name` và `phone` được cập nhật ở tài khoản User.
- 200: bác sĩ sau khi sửa
- 400: `Chuyên khoa không tồn tại`
- 404: `Không tìm thấy bác sĩ`

### DELETE /api/doctors/:id
- Quyền: admin
- Xoá hồ sơ bác sĩ và tài khoản đăng nhập của bác sĩ đó.
- 200: `{ "message": "Đã xoá bác sĩ" }`
- 409: `Không thể xoá: bác sĩ đang có lịch hẹn`
- 404: `Không tìm thấy bác sĩ`

## Ghi chú cho nhóm

- `_id` của bác sĩ dùng cho lịch hẹn (C, D). `_id` của chuyên khoa dùng để lọc.
- Chưa có API để admin xem số điện thoại của bác sĩ.