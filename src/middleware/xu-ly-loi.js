// Bọc handler async và chuẩn hóa phản hồi lỗi, không lộ chi tiết SQL hay đường dẫn nội bộ
const log = require('../tien-ich/ghi-log');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const loi404 = (req, res) => res.status(404).json({
  thanhCong: false,
  maLoi: 'KHONG_TIM_THAY',
  thongBao: 'Đường dẫn không tồn tại.'
});

const loiTongThe = (err, req, res, next) => {
  log.logError('Lỗi không xử lý được: ' + req.method + ' ' + req.originalUrl, err);
  res.status(err.status || 500).json({
    thanhCong: false,
    maLoi: 'LOI_HE_THONG',
    thongBao: 'Hệ thống tạm thời gián đoạn, vui lòng thử lại sau.'
  });
};

module.exports = { asyncHandler, loi404, loiTongThe };
