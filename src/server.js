// Điểm khởi động máy chủ: nạp cấu hình, kết nối DB, seed dữ liệu, lắng nghe cổng, khởi động bot
const cauHinh = require('./cau-hinh/nap-moi-truong');
require('./cau-hinh/ket-noi-db');
const { seed } = require('../database/seed-du-lieu');
const app = require('./app');
const { khoiTaoBot } = require('./bot-telegram/khoi-tao-bot');
const { batDauThongBaoSpin12 } = require('./bot-telegram/thong-bao-spin12');
const log = require('./tien-ich/ghi-log');

seed();

app.listen(cauHinh.cong, () => {
  log.logInfo(`Máy chủ Cafe Sửa GC đang chạy tại cổng ${cauHinh.cong} (môi trường: ${cauHinh.noiDo}).`);
});

khoiTaoBot();
batDauThongBaoSpin12();

// Spin 12 Con giáp: luôn chạy bộ tất toán nền; trạng thái mở/đóng do Admin điều khiển trong DB.
// Khi đóng game, các phiên đã phát sinh cược vẫn được tất toán và trả thưởng đúng hạn.
require('./dich-vu/vu-spin-12-con-giap').batDauTuDongTatToan();

// Không để một lời hứa bị từ chối làm sập cả máy chủ
process.on('unhandledRejection', (loi) => log.logError('Promise bị từ chối không xử lý:', loi));
