# Quản lý quỹ Spin 12 Con giáp

## Nguyên tắc sổ quỹ
- Quỹ Spin12 là quỹ riêng trong `quy_game`, với `ma_game = 'spin12'`.
- Khi cược được chấp nhận, toàn bộ tiền cược được ghi **THU** vào quỹ ngay trong cùng transaction trừ tiền người chơi.
- Khi người chơi thắng, khoản thưởng thực tế được ghi **CHI** khỏi quỹ trong cùng transaction cộng tiền người chơi. Quỹ được phép âm; không chặn hoặc trì hoãn trả thưởng.
- Khi người chơi xóa cược hợp lệ, khoản cược được hoàn lại và ghi **HOÀN CƯỢC** (chi ra khỏi quỹ).
- Admin bơm quỹ là một dòng **BƠM QUỸ** riêng, không gộp vào doanh thu cược.
- Công thức: `quỹ cuối = quỹ đầu + thu cược + Admin bơm - trả thưởng - hoàn cược`.
- Tổng thu cược là tổng cược đã được chấp nhận; nếu cược được hoàn thì khoản hoàn được thống kê riêng, tránh tính nhầm doanh thu ròng.
- Mỗi biến động đều ghi vào `lich_su_quy_game`; thao tác cập nhật quỹ và số dư người chơi dùng chung transaction.

## Admin
- Tab **Quỹ Spin12** hiển thị số dư hiện tại, tổng cược đã thu, tổng Admin đã bơm, tổng thưởng đã chi và tổng cược đã hoàn.
- Lịch sử hiển thị thời gian, loại giao dịch, thu (+)/chi (-), số dư trước/sau, ghi chú và người thực hiện.
- Admin có thể đóng/mở Spin12. Khi đóng, không nhận cược mới; các cược hợp lệ đã có vẫn được tất toán và trả thưởng.

## Nâng cấp database cũ
- Khi thêm cột thống kê thu cược lần đầu, hệ thống cộng lại các khoản cược còn lưu trong `lich_su_spin` và các phiên chưa tất toán vào quỹ.
- Những phiên lịch sử đã bị hệ thống dọn khỏi database không thể khôi phục doanh thu cược chính xác. Từ sau nâng cấp, mọi giao dịch được ghi đầy đủ.
