# Cấu hình Telegram Inbox cho Quản Lý Spin12

1. Trên Render, giữ `BOT_TOKEN` là token bot Telegram đang dùng.
2. Thêm biến môi trường `SPIN12_MANAGER_UID` với Telegram numeric user ID của Quản Lý.
3. Deploy lại dịch vụ.
4. Quản Lý mở cuộc trò chuyện riêng với bot và nhấn `/start` ít nhất một lần để Telegram cho phép bot gửi tin riêng.

Mỗi phiên, hệ thống tạo các tin nhắn Telegram mới:
- Một tin thông tin phiên trước (gửi một lần sau khi phiên trước đã tất toán).
- Ba tin snapshot cược hiện tại tại các mốc còn 30 giây, 15 giây và 3 giây trước khi khóa cược.

Các snapshot chứa tổng cược của cả 12 cửa trên toàn hệ thống, quỹ hiện tại và quỹ ban đầu. Trạng thái gửi được lưu trong database để hạn chế gửi trùng. Nếu Telegram từ chối gửi, Render Logs ghi lại lỗi; cần kiểm tra UID và việc Quản Lý đã nhấn `/start`.


## API truy vấn dữ liệu dự phòng

Để Quản Lý có thể tự lấy lại snapshot khi cần, thêm `SPIN12_MANAGER_API_KEY` trên Render. Sau deploy, gọi:

- `GET /api/manager/spin12/snapshot`
- Header: `X-API-Key: <SPIN12_MANAGER_API_KEY>`

API chỉ đọc dữ liệu, không đặt cược và không thay đổi số dư. Các trường phiên trước chưa có hoặc chưa tất toán được trả về `null`, không tự thay bằng 0. `cuocHienTai` trả đủ 12 cửa, mỗi phần tử có `id` và `TT` (tổng cược toàn hệ thống).
