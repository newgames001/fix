// Controller đăng nhập Telegram và chế độ kiểm thử cục bộ
const { asyncHandler } = require('../middleware/xu-ly-loi');
const vuXacThuc = require('../dich-vu/vu-xac-thuc');
const { traThanhCong, traLoi } = require('./dung-chung');

const dangNhapTelegram = asyncHandler(async (req, res) => {
  try {
    const ketQua = vuXacThuc.dangNhapTelegram({
      initData: req.body.initData,
      maRef: req.body.maRef
    });
    traThanhCong(
      res,
      { token: ketQua.token, hoSo: ketQua.nguoiChoi, vuaMoi: ketQua.vuaMoi, vaiTro: ketQua.vaiTro },
      'Đăng nhập thành công!'
    );
  } catch (loi) {
    traLoi(res, loi);
  }
});

// Chỉ phục vụ môi trường phát triển, bị chặn khi NODE_ENV=production
const dangNhapPhatTrien = asyncHandler(async (req, res) => {
  try {
    const ketQua = vuXacThuc.dangNhapPhatTrien({
      telegramId: req.body.telegramId || 100000001,
      tenHienThi: req.body.tenHienThi || 'Người chơi kiểm thử',
      maRef: req.body.maRef
    });
    traThanhCong(
      res,
      { token: ketQua.token, hoSo: ketQua.nguoiChoi, vuaMoi: ketQua.vuaMoi, vaiTro: ketQua.vaiTro },
      'Đăng nhập kiểm thử thành công.'
    );
  } catch (loi) {
    traLoi(res, loi);
  }
});

module.exports = { dangNhapTelegram, dangNhapPhatTrien };
