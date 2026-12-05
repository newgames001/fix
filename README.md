# Cafe Sửa GC — Xưởng Gia Công (Telegram Mini App)

Game gia công tại xưởng kiểu Telegram Mini App: backend **Node.js + Express + SQLite**, frontend vanilla ES Modules giữ bố cục giao diện bản demo, xác thực bằng **Telegram initData**, rút VND thật qua **Vietcombank theo quy trình duyệt thủ công**, có trang quản trị nội bộ mở bằng mã bí mật.

## 1. Tính năng chính

- Gia công theo chu kỳ 3 giờ, tốc độ đầu 25 g/giờ (dữ liệu lưu gram; giao diện tự đổi sang kg/giờ); máy gia công và kho thành phẩm nâng cấp được (giữ nguyên thông số demo).
- Quy đổi 1 kg (1.000 g) = 1₫ nội bộ; 4 gói quy đổi 100 kg / 500 kg / 1 tấn / 2 tấn.
- Khối lượng hiển thị tự quy đổi g → kg → tấn: dưới 1.000 g ghi g, từ 1.000 g ghi kg, từ 1.000 kg ghi tấn (1 kg = 1.000 g, 100 g = 0,1 kg); cột dữ liệu và payload API vẫn lưu số gram thô.
- Liên kết tài khoản Vietcombank (một lần, mã hóa AES-256-GCM), tạo đơn rút 10K / 20K / 50K / 100K₫; **không tự động chuyển khoản**, quản trị đối soát và xử lý thủ công.
- Giftcode, xem quảng cáo nhận thưởng (cooldown 899 giây), nhiệm vụ chính thức/đối tác, giới thiệu bạn bè, bảng xếp hạng, kho đồ.
- **Spin 12 Con giáp** (thay Vòng quay may mắn): cược 12 cửa, 3 cầu quay mỗi 62 giây, 11 con thường 1 ăn 1.95, Rồng 1 ăn x30; **mặc định tắt** qua công tắc `FEATURE_SPIN_12=false`, đặt `true` để mở.
- Trang quản trị `/admin`: mở bằng mã bí mật `ADMIN_MA_BI_MAT` nhập tại ô GiftCode (tab Nhiệm vụ); duyệt đơn rút, tạo giftcode, bật/tắt nhiệm vụ, chỉnh cấu hình, xem nhật ký.

## 2. Công nghệ

| Thành phần | Lựa chọn |
|---|---|
| Máy chủ | Express 4 |
| Cơ sở dữ liệu | SQLite (better-sqlite3, truy vấn tham số hóa) |
| Xác thực | Telegram initData (HMAC-SHA256) + JWT |
| Bot | Telegraf |
| Kiểm tra dữ liệu | Zod |
| Bảo mật | Helmet, CORS, rate limit, mã hóa AES-256-GCM số tài khoản |
| Frontend | HTML/CSS/ES Modules thuần, không build tool |

## 3. Cấu trúc thư mục

```
cafeSuaGC/
├── src/
│   ├── app.js                     # Cấu hình Express, tĩnh, API, lỗi
│   ├── server.js                  # Điểm khởi động: DB, seed, listen, bot
│   ├── cau-hinh/                  # Biến môi trường, hằng số game, công tắc tính năng, kết nối DB
│   ├── middleware/                # Xác thực, phân quyền, công tắc, rate limit, Zod, lỗi
│   ├── mo-hinh/                   # Tầng truy vấn SQLite theo bảng
│   ├── dich-vu/                   # Nghiệp vụ: gia công, nâng cấp, rút tiền, giftcode...
│   ├── bo-dieu-khien/             # Xử lý request/response theo route
│   ├── duong-dan/                 # Định nghĩa router /api
│   ├── bot-telegram/              # Khởi tạo bot, xử lý tham chiếu start=
│   └── tien-ich/                  # Mã hóa, sinh mã, định dạng, log, lỗi nghiệp vụ
├── database/
│   ├── schema.sql                 # Toàn bộ bảng SQLite
│   └── seed-du-lieu.js            # Cấu hình mặc định + nhiệm vụ mẫu
├── public/
│   ├── index.html                 # Giao diện Mini App (giữ markup demo)
│   ├── css/style.css              # Toàn bộ CSS tách từ demo + lớp khóa tính năng
│   ├── js/                        # Các module giao diện theo màn hình
│   └── admin/                     # Trang quản trị nội bộ
├── scripts/kiem-tra-cau-truc.js   # Kiểm tra tệp bắt buộc + cú pháp JS
├── tai-lieu/                      # Hướng dẫn chạy, mô tả API, thiết kế bảo mật
├── .env.example
└── package.json
```

## 4. Chạy nhanh

```bash
npm install
cp .env.example .env          # Điền JWT_SECRET, ENCRYPTION_KEY, BOT_TOKEN...
npm run seed                  # Nạp cấu hình mặc định và nhiệm vụ mẫu
npm start                     # Mặc định http://localhost:3000
```

- Mini App: `http://localhost:3000/`
- Trang quản trị: `http://localhost:3000/admin/` — nhập `ADMIN_MA_BI_MAT` tại ô GiftCode trong tab Nhiệm vụ để mở quyền; không dùng form tên/mật khẩu.

Chi tiết cấu hình bot, biến môi trường và quy trình vận hành rút tiền: xem `tai-lieu/huong-dan-chay.md`.

## 4a. Ảnh render kiểm thử

Thư mục `tai-lieu/render/` gồm 12 ảnh chụp màn hình thật khi chạy `npm start`: gia công đang chạy, nâng cấp, nhiệm vụ & tiện ích, Spin 12 Con giáp đang khóa (ảnh chụp từ bản Vòng quay cũ), bạn bè, xếp hạng, quy đổi, rút tiền, kho đồ, cùng ba màn hình quản trị (đơn rút, người chơi, giftcode).

## 5. Quy ước mã nguồn

- Định danh biến/hàm/class/module: tiếng Việt không dấu.
- Chú thích và nội dung giao diện: tiếng Việt có dấu; giữ nguyên từ khóa JavaScript, tên thư viện và API ngoài.
- Mọi biến động tài nguyên ghi vào bảng `giao_dich`; đơn rút giữ chỗ số dư và chỉ hoàn khi bị từ chối.
- Khối lượng nghiệp vụ lưu bằng gram (g); hàm `dinhDangKhoiLuong` (`src/tien-ich/dinh-dang.js`, `public/js/giao-dien.js`) tự chọn g / kg / tấn khi trình bày; không đổi tên cột DB hay giá trị số trong API.
