// Xác thực JWT do phía cấp phát sau khi verify Telegram initData
const jwt = require('jsonwebtoken');
const cauHinh = require('../cau-hinh/nap-moi-truong');
const log = require('../tien-ich/ghi-log');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');

const khoaTam = 'khoa-tam-phat-trien-khong-dung-production';

const xacThuc = (req, res, next) => {
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) {
    return res.status(401).json({
      thanhCong: false,
      maLoi: 'THIEU_TOKEN',
      thongBao: 'Phiên đăng nhập không hợp lệ, vui lòng mở lại ứng dụng.'
    });
  }

  try {
    const payload = jwt.verify(token, cauHinh.jwtBiMat || khoaTam);
    req.nguoiChoi = {
      telegramId: Number(payload.sub),
      tenHienThi: payload.ten || 'Nguoi choi',
      vaiTro: payload.vaiTro || 'nguoi_choi'
    };

    // Token admin (sub = 'admin') không có hồ sơ người chơi nên bỏ qua bước này.
    // Với người chơi: JWT còn hạn nhưng DB đã mất dữ liệu (Render free xóa tệp sau mỗi lần deploy/khởi động lại)
    // thì trả 401 để frontend tự đăng nhập lại, thay vì để service đọc nc = undefined và văng lỗi 500.
    if (req.nguoiChoi.vaiTro !== 'admin' && !hNguoiChoi.timTheoId(req.nguoiChoi.telegramId)) {
      log.logWarn('Token còn hạn nhưng người chơi không có trong DB: ' + req.nguoiChoi.telegramId);
      return res.status(401).json({
        thanhCong: false,
        maLoi: 'NGUOI_CHOI_KHONG_TON_TAI',
        thongBao: 'Dữ liệu phiên cũ không còn, đang đăng nhập lại.'
      });
    }
    return next();
  } catch (loi) {
    log.logWarn('Token JWT không hợp lệ: ' + loi.message);
    return res.status(401).json({
      thanhCong: false,
      maLoi: 'TOKEN_KHONG_HOP_LE',
      thongBao: 'Phiên đăng nhập hết hạn, vui lòng mở lại ứng dụng.'
    });
  }
};

module.exports = { xacThuc };
