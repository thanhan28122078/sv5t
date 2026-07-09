# Website hỗ trợ hồ sơ “Sinh viên 5 tốt”

MVP full-stack được code theo PRD trong file `prd_sinh_vien_5_tot(1).md`. Project dùng **Next.js App Router + TypeScript + Prisma + SQLite** để chạy local nhanh, không cần cài PostgreSQL cho bản demo.

## Tính năng đã có

### Auth và phân quyền

- Đăng nhập bằng session cookie ký HMAC.
- Hash mật khẩu bằng `scrypt` của Node.js.
- Role `ADMIN` và `STUDENT`.
- Redirect dashboard theo role.
- API và page nội bộ đều kiểm tra quyền.

### Admin

- Dashboard thống kê số sinh viên, số hoạt động, minh chứng chờ duyệt, số sinh viên đủ điều kiện.
- Quản lý năm xét danh hiệu, đặt năm active.
- Quản lý nhóm tiêu chí, tiêu chí chính, tiêu chí phụ.
- Cấu hình rule tiêu chí phụ theo nhóm hoặc global.
- Tạo hoạt động và gán vào một hoặc nhiều tiêu chí.
- Upload danh sách kết quả hoạt động bằng CSV gồm cột `mssv,ho_ten`.
- Danh sách kết quả chỉ có API admin xem preview, không hiển thị cho sinh viên.
- Duyệt hoặc từ chối minh chứng thủ công, kèm ghi chú.
- Xem danh sách sinh viên và export CSV kết quả.

### Sinh viên

- Dashboard tiến độ hồ sơ.
- Xem 5 nhóm tiêu chí demo và các tiêu chí do admin cấu hình.
- Tick hoạt động đã tham gia.
- Nếu hoạt động có danh sách kết quả và MSSV match, hệ thống tự chuyển `AUTO_VERIFIED`.
- Nếu không match nhưng admin cho phép, sinh viên có thể nộp minh chứng bổ sung.
- Nếu hoạt động không có danh sách kết quả, sinh viên nộp file/link/mô tả để admin duyệt.
- Xem trạng thái minh chứng, ghi chú từ chối và upload lại.

### Logic xét đạt

Logic nằm trong:

- `lib/evaluation-core.ts`: hàm pure để test.
- `lib/evaluation.ts`: đọc DB và gọi logic core.

Một tiêu chí được xem là đạt nếu có ít nhất một hoạt động mapping tới tiêu chí đó với submission status:

- `AUTO_VERIFIED`
- `MANUALLY_APPROVED`

Các trạng thái `PENDING_REVIEW`, `REJECTED`, `SELECTED`, `NOT_FOUND_IN_UPLOADED_RESULT` không được tính là đạt.

## Cấu trúc chính

```text
student-5-good/
  app/
    api/
      auth/
      admin/
      student/
      evidence/
    login/
    admin/
    student/
  components/
  lib/
    auth.ts
    db.ts
    evaluation-core.ts
    evaluation.ts
    upload.ts
    csv.ts
  prisma/
    schema.prisma
    seed.ts
  tests/
    evaluation-core.test.ts
```

## Cài đặt và chạy local

### 1. Cài dependencies

```bash
npm install
```

### 2. Tạo file `.env`

```bash
cp .env.example .env
```

Nội dung mặc định:

```env
DATABASE_URL="file:./dev.db"
SESSION_SECRET="change-this-secret-in-production"
```

Thay DATABASE_URL theo "postgresql://postgres:[MAT_KHAU]@localhost:5432/student5good?schema=public"

### 3. Tạo database và seed data

```bash
npm run prisma:migrate
npm run db:seed
```

Hoặc reset nhanh:

```bash
npm run db:reset
```

### 4. Chạy dev server

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

## Tài khoản demo

### Admin

```text
Email: admin@example.com
Password: admin123456
```

### Sinh viên

```text
Email: student@example.com
Password: student123456
Họ tên: Nguyễn Văn A
MSSV: 20211234
```

## Seed data demo

Project seed sẵn:

- 1 admin.
- 1 sinh viên.
- 1 năm xét active: `Sinh viên 5 tốt 2025-2026`.
- 5 nhóm tiêu chí:
  - Đạo đức tốt
  - Học tập tốt
  - Thể lực tốt
  - Tình nguyện tốt
  - Hội nhập tốt
- Mỗi nhóm có 1 tiêu chí chính bắt buộc và 2 tiêu chí phụ.
- Một số hoạt động demo:
  - `Hiến máu nhân đạo 2026`: có danh sách kết quả, MSSV `20211234` được auto verify.
  - `Hội thảo quốc tế về AI`: không có danh sách kết quả, cần upload minh chứng.
  - `Giải chạy sinh viên khỏe`: có danh sách kết quả nhưng không có MSSV `20211234`, cho phép upload bổ sung.
  - Một số hoạt động xác nhận demo cho tiêu chí chính khác.

## Test logic xét đạt

```bash
npm test
```

Test kiểm tra:

- Thiếu tiêu chí chính bắt buộc thì chưa đạt.
- Thiếu tiêu chí phụ theo nhóm thì chưa đạt.
- Đủ main + đủ sub thì qualified.
- Có minh chứng pending thì trạng thái pending_review.

## Upload CSV kết quả hoạt động

Vào Admin → Hoạt động → chọn hoạt động → upload CSV.

Format CSV:

```csv
mssv,ho_ten
20211234,Nguyễn Văn A
20215678,Trần Thị B
```

MSSV là khóa chính để match. Họ tên chỉ dùng để tham khảo.

## Lưu ý MVP

- Bản demo dùng SQLite để dễ chạy. Production nên đổi sang PostgreSQL.
- Upload minh chứng được lưu trong `storage/evidence` và chỉ trả file qua API có kiểm tra quyền.
- MVP hỗ trợ CSV cho danh sách kết quả. XLSX có thể bổ sung sau bằng `xlsx` hoặc parser tương đương.
- UI chưa dùng shadcn/ui để giữ dependency nhẹ, nhưng đã có Tailwind responsive.
- Đây là MVP đầy đủ nghiệp vụ lõi, không phải bản production hardening cuối cùng.

## Gợi ý nâng cấp production

- Chuyển DB sang PostgreSQL.
- Dùng S3-compatible storage cho file minh chứng.
- Thêm audit log riêng cho thao tác duyệt/từ chối.
- Thêm quản lý tài khoản sinh viên/import sinh viên hàng loạt.
- Thêm pagination/filter sâu cho trang admin.
- Thêm Excel export `.xlsx` thay vì CSV data URL.
- Thêm rate limit login và CSRF token nếu triển khai public.
