// Chặn API khi công tắc tính năng đang tắt (ví dụ Spin 12 Con giáp tạm đóng)
const { coTinhNang } = require('../cau-hinh/tinh-nang');

const kiemTraTinhNang = (tenTinhNang) => (req, res, next) => {
  if (coTinhNang(tenTinhNang)) return next();
  return res.status(403).json({
    thanhCong: false,
    maLoi: 'TINH_NANG_TAM_NGUNG',
    thongBao: 'Tính năng tạm tắt bảo trì, vui lòng quay lại sau.'
  });
};

module.exports = { kiemTraTinhNang };
