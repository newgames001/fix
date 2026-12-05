# Hướng dẫn chạy dự án Cafe Sửa GC — Xưởng Gia Công

## 1. Yêu cầu môi trường

- Node.js 18 trở lên (đã kiểm thử trên Node 22), npm 9+.
- Không cần cài MySQL/PostgreSQL: dữ liệu lưu trong SQLite tại `database/du-lieu.db`.
- Telegram Bot token lấy từ [@BotFather](https://t.me/BotFather) khi chạy thật; có thể bỏ trống khi phát triển cục bộ.

## 2. Cài đặt

```bash
npm install
cp .env.example .env
```

Chỉnh sửa `.env` theo bảng bên dưới, sau đó:

```bash
npm run seed     # Nạp cấu hình mặc định và 9 nhiệm vụ mẫu (tùy chọn, server cũng tự seed khi khởi động)
npm start        # Khởi động tại http://localhost:3000
```

Kiểm tra cú pháp và cấu trúc trước khi chạy:

```bash
npm run kiem-cau-truc
```

## 3. Bảng biến môi trường (`.env`)

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | Có | `development` hoặc `production`; production bắt buộc đủ bí mật và chặn đăng nhập kiểm thử. |
| `PORT` | Không | Cổng HTTP, mặc định `3000`. |
| `BOT_TOKEN` | Production bắt buộc | Token bot Telegram từ @BotFather. |
| `BOT_USERNAME` | Nên có | Tên bot không dấu `@`, dùng tạo link mời `t.me/<bot>?start=<mã>`. |
| `WEBAPP_URL` | Production bắt buộc | URL HTTPS công khai của Mini App, ví dụ `https://game.example.com`. |
| `JWT_SECRET` | Production bắt buộc | Khóa ký JWT; sinh chuỗi ngẫu nhiên dài. |
| `ENCRYPTION_KEY` | Production bắt buộc | Khóa mã hóa AES-256-GCM thông tin tài khoản ngân hàng. |
| `ADMIN_MA_BI_MAT` | Production bắt buộc | Mã bí mật mở trang quản trị: nhập tại ô GiftCode trong tab Nhiệm vụ; đặt chuỗi dài, ngẫu nhiên, không công khai. |
| `CORS_ORIGIN` | Không | Danh sách origin cách bởi dấu phẩy; để trống ở dev. |
| `FEATURE_SPIN_12` | Không | `true`/`false`, mặc định `false` (Spin 12 Con giáp tạm đóng). Vẫn đọc `FEATURE_VONG_QUAY` cũ nếu chưa đổi tên. |
| `DB_PATH` | Không | Đường dẫn file SQLite; trống = `database/du-lieu.db`. |
| `FEATURE_RUT_TIEN` | Không | `true`/`false`, mặc định `true`. |

## 4. Chạy phát triển cục bộ

1. Để trống `BOT_TOKEN`, khởi động `npm run dev`.
2. Mở `http://localhost:3000/`: frontend tự gọi `/api/xac-thuc/dang-nhap-dev` để tạo người chơi kiểm thử khi không có `initData` Telegram.
3. Mở ứng dụng, vào tab Nhiệm vụ → ô Mã Quà Tặng, nhập `ADMIN_MA_BI_MAT`; đúng mã sẽ tự mở `http://localhost:3000/admin/` với phiên quản trị.
4. Chế độ `dang-nhap-dev` **tự động bị chặn** khi `NODE_ENV=production`.

## 5. Cấu hình bot Telegram khi chạy thật

1. @BotFather: `/newbot` lấy token → điền `BOT_TOKEN`.
2. Đặt `BOT_USERNAME` và `WEBAPP_URL` (HTTPS bắt buộc với Telegram).
3. Trong BotFather:
   - `/setmenubebutton` hoặc `/newapp` gắn nút Web App trỏ tới `WEBAPP_URL`.
   - Người chơi mở bot, bấm nút Web App; hệ thống xác thực `initData` bằng HMAC-SHA256 với `BOT_TOKEN`.
4. Link mời bạn bè có dạng `https://t.me/<BOT_USERNAME>?start=<ma_gioi_thieu>`, mã được xử lý ở `src/bot-telegram/xu-ly-tham-chieu.js`.

## 6. Quy trình rút tiền thủ công (Vietcombank)

Hệ thống **không tự động chi tiền thật**. Luồng chuẩn:

1. Người chơi vào tab Tài chính → Rút Tiền, liên kết VCB (chủ tài khoản, số tài khoản; dữ liệu được mã hóa AES-256-GCM, chỉ hiển thị 4 số cuối).
2. Chọn mệnh giá 10K / 20K / 50K / 100K₫ và gửi đơn: số dư VND nội bộ được **giữ chỗ**, đơn ở trạng thái `cho_duyet`.
3. Quản trị viên mở `/admin/` → tab Đơn rút, đối soát danh sách, chuyển khoản thủ công qua VCB, rồi bấm **Đã trả**.
4. Nếu không chi được, bấm **Từ chối**: số tiền giữ chỗ được hoàn lại cho người chơi và ghi vào sổ giao dịch.
5. Mức rút tối thiểu/tối đa chỉnh trong tab Cấu hình: `rut_toi_thieu`, `rut_toi_da`; giá trị `0` nghĩa chưa giới hạn. Nên đặt mức cụ thể trước khi vận hành thật.

## 7. Bật/tắt tính năng

- Spin 12 Con giáp: `FEATURE_SPIN_12=true`; khi `false`, API `/spin-12-con-giap/*` trả lỗi 403 và frontend khóa nút hiển thị lớp “Spin 12 Con giáp tạm khóa”.
- Rút tiền: `FEATURE_RUT_TIEN=false` để tạm đóng toàn bộ endpoint rút.

## 8. Checklist production

- [ ] `NODE_ENV=production`, đủ `JWT_SECRET`, `ENCRYPTION_KEY`, `BOT_TOKEN`.
- [ ] `ADMIN_MA_BI_MAT` dài, ngẫu nhiên, không dùng giá trị mẫu.
- [ ] Dùng domain HTTPS; khai báo `CORS_ORIGIN` chính xác.
- [ ] Chạy qua process manager (PM2/systemd) và reverse proxy (Nginx).
- [ ] Sao lưu định kỳ `database/du-lieu.db` (WAL mode).
- [ ] Chưa bật `dang-nhap-dev` trên production (hệ thống tự chặn).
- [ ] Thiết lập `rut_toi_thieu` / `rut_toi_da` trước khi nhận rút thật.
