# Thiết kế bảo mật Cafe Sửa GC — Xưởng Gia Công

Tài liệu mô tả các lớp kiểm soát đã triển khai trong mã nguồn và khuyến nghị vận hành. Mục tiêu: người chơi không tự sửa được số dư, không gian lận thưởng, không lộ dữ liệu ngân hàng, và mọi thao tác tiền thật đều có đối soát thủ công.

## 1. Xác thực người chơi

### 1.1. Telegram initData
- Chuẩn xác thực của Telegram Mini App: chuỗi `initData` được `crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN)` làm khóa thứ hai, băm HMAC-SHA256 và so khớp với trường `hash` (xem `src/dich-vu/vu-xac-thuc.js`).
- Chỉ dữ liệu hợp lệ mới được tạo hồ sơ và cấp JWT; sai chữ ký trả lỗi 401 `INITDATA_KHONG_HOP_LE` ở production.
- `user.id` từ payload hợp lệ được làm khóa hồ sơ; client không được tự khai telegramId.

### 1.2. JWT
- Sau xác thực, server ký JWT HS256 bằng `JWT_SECRET`, thời hạn 7 ngày, payload gồm `sub` (telegramId), `ten`, `vaiTro`.
- Middleware `src/middleware/xac-thuc-telegram.js` verify mọi request `/api` có token; thiếu/sai/hết hạn trả 401, không lộ nguyên nhân nội bộ.
- Frontend lưu token trong `sessionStorage` (mất khi đóng phiên), gắn header `Authorization: Bearer`.

### 1.3. Chế độ kiểm thử
- `/api/xac-thuc/dang-nhap-dev` chỉ tồn tại khi `NODE_ENV != production`; production ném lỗi `CHE_DO_DEV_BI_CHAN` 403.

## 2. Phân quyền quản trị

- Mở quyền quản trị bằng `ADMIN_MA_BI_MAT` nhập tại ô GiftCode trong tab Nhiệm vụ; so khóa bằng `crypto.timingSafeEqual` (chống so sánh thời gian). Không còn form tên đăng nhập/mật khẩu.
- Đúng mã, server ký JWT vai trò `admin`; route quản trị gắn hai lớp: `xacThuc` (JWT hợp lệ) rồi `phanQuyenAdmin` (vai trò `admin`); người chơi thường nhận 403 `KHONG_CO_QUYEN`.
- Người có Telegram ID nằm trong bảng `quan_tri` được gán vai trò admin khi đăng nhập Telegram.
- Mọi thao tác quản trị (mở bằng mã, duyệt đơn, tạo code, bật/tắt nhiệm vụ, đổi cấu hình) ghi vào `nhat_ky_quan_tri` với hành động, đối tượng, chi tiết và người thực hiện.

## 3. Bảo vệ dữ liệu nhạy cảm

- Thông tin chủ tài khoản và số tài khoản VCB lưu **dạng mã hóa AES-256-GCM** (`src/tien-ich/ma-hoa.js`), mỗi bản ghi có IV ngẫu nhiên và tag xác thực; không bao giờ lưu plaintext trong bảng `ngan_hang_nguoi_choi`.
- Khi trả về client, số tài khoản chỉ hiển thị dạng `****1234` qua `cheSoTaiKhoan`.
- `JWT_SECRET`, `ENCRYPTION_KEY`, `BOT_TOKEN`, `ADMIN_MA_BI_MAT` đọc từ `.env`; tệp `.env` nằm trong `.gitignore`; production khởi động sẽ dừng nếu thiếu bí mật.
- Lỗi 500 chỉ trả thông báo chung `LOI_HE_THONG`; chi tiết SQL/stack chỉ ghi log phía server (`src/middleware/xu-ly-loi.js`).

## 4. Chống gian lận nghiệp vụ

### 4.1. Số dư do server quyết định
- Sản lượng gia công lưu bằng gram (g) trong chu kỳ 3 giờ; server tính theo mốc thời gian `thoi_diem_bat_dau`, không tin timer client; `buffer` bị chặn trên bởi `suc_chua`. Lớp hiển thị tự quy đổi g → kg → tấn (1 kg = 1.000 g) nhưng không thay đổi số gram lưu trong DB.
- Thưởng giftcode, quảng cáo, Spin 12 Con giáp, nhiệm vụ, giới thiệu đều tính và trừ/nghìn trên server; client chỉ gửi yêu cầu.

### 4.2. Giao dịch nhất quán
- Các thao tác biến động tài nguyên chạy trong `db.transaction()` (chế độ WAL của SQLite).
- Mọi biến động ghi bảng `giao_dich` với loại hình, số thay đổi và số dư sau giao dịch để đối soát.

### 4.3. Đơn rút tiền thủ công
- Tạo đơn: trừ/giữ chỗ VND nội bộ trong transaction; chặn nhiều đơn treo cùng lúc (`CO_DON_TREO`).
- `idIdempotency` duy nhất (`id_idempotency` UNIQUE) chống gửi trùng thao tác tạo đơn.
- `da_tra`: chỉ ghi nhận sau khi quản trị chuyển khoản VCB thủ công; hệ thống **không gọi API ngân hàng tự động**.
- `tu_choi`: hoàn lại đúng `noi_giu_cho` cho người chơi và ghi sổ giao dịch `rut_hoan_giu_cho`.
- Mức `rut_toi_thieu` / `rut_toi_da` cấu hình được; `0` nghĩa chưa giới hạn — cần đặt mức cụ thể trước vận hành thật.

### 4.4. Chống lạm dụng thưởng
- Giftcode: mỗi người dùng chỉ đổi một lần (`UNIQUE(telegram_id, ma)`), kiểm tra hạn dùng và tổng lượt `tong_luot`; route giới hạn 8 phút/lượt mỗi phút.
- Quảng cáo: `impression_id` UNIQUE chống nhận trùng; cooldown 899 giây tính theo server; giới hạn 10 lần/phút.
- Spin 12 Con giáp: đặt/xóa/cược lại giới hạn 90 lần/phút; kết quả bốc bằng `crypto.randomInt` trên server, độc lập với số tiền cược và chỉ bốc sau khi cược đã khóa; đồng hồ phiên lấy từ server; hạn mức cược mỗi cửa; route bị middleware công tắc chặn khi `FEATURE_SPIN_12=false`.
- Rate limit tổng 120 request/phút/IP; riêng giftcode 8, quay 10, quảng cáo 10, rút tiền 5 trong 60 giây.

### 4.5. Kiểm tra nhập liệu
- Mọi body quan trọng kiểm tra bằng Zod tại route (độ dài, kiểu số, phạm vi `chiSoGoi` 0–3, số tiền nguyên dương...).
- Tầng dữ liệu dùng truy vấn tham số hóa `?`; không nối chuỗi SQL từ input.

## 5. Lớp HTTP và hạ tầng

- `helmet` đặt header bảo mật; `cors` chỉ cho origin trong `CORS_ORIGIN` (production) hoặc mở khi dev trống.
- Giới hạn dung lượng body JSON 256 KB.
- Tĩnh hóa thư mục `public/`; không phục vụ tệp mã nguồn `.env`, `src/`, `database/` ra ngoài (chỉ nằm dưới cây dự án, không được mount tĩnh).
- Gợi ý vận hành: chạy sau reverse proxy HTTPS (Nginx), PM2/systemd tự khởi động lại; sao lưu định kỳ `database/du-lieu.db`; mã bí mật quản trị không công khai trong mã hay giao diện người chơi, trang `/admin` không có form đăng nhập và chỉ dùng được khi đã có JWT admin.

## 6. Giảm phạm vi tính năng theo yêu cầu vận hành

- Spin 12 Con giáp mặc định `FEATURE_SPIN_12=false`: middleware trả 403 và frontend hiển thị lớp khóa, nút bị mờ.
- Rút tiền mặc định bật nhưng hoàn toàn thủ công; tắt nhanh bằng `FEATURE_RUT_TIEN=false` mà không sửa mã.

## 7. Đánh giá còn lại (khuyến nghị giai đoạn sau)

- Tích hợp SDK quảng cáo thật và chống giả lập impression trước khi mở thưởng quy mô lớn.
- Xác minh thành viên kênh/nhóm bằng `bot.telegram.getChatMember` khi nhiệm vụ gắn `kenh_id` (hiện để mở khi chưa cấu hình).
- Thêm báo cáo đối soát hằng ngày giữa bảng `giao_dich` và sổ chuyển khoản VCB.
- Rotate `JWT_SECRET` / `ENCRYPTION_KEY` định kỳ và lưu khóa ở trình quản lý bí mật của hạ tầng.
