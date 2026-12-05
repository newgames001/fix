// Controller thao tác gia công chu kỳ 3 giờ
const vuKhaiThac = require('../dich-vu/vu-khai-thac');
const { traThanhCong, traLoi } = require('./dung-chung');
const { dinhDangKhoiLuong } = require('../tien-ich/dinh-dang');

const trangThai = (req, res) => {
  traThanhCong(res, vuKhaiThac.layTrangThai(req.nguoiChoi.telegramId));
};

const batDau = (req, res) => {
  try {
    const ketQua = vuKhaiThac.batDau(req.nguoiChoi.telegramId);
    traThanhCong(res, ketQua, 'Bắt đầu chu kỳ gia công 3 giờ!');
  } catch (loi) {
    traLoi(res, loi);
  }
};

const thuHoach = (req, res) => {
  try {
    const ketQua = vuKhaiThac.thuHoach(req.nguoiChoi.telegramId);
    traThanhCong(res, ketQua, `Đã xuất kho +${dinhDangKhoiLuong(ketQua.thuHoach)}!`);
  } catch (loi) {
    traLoi(res, loi);
  }
};

module.exports = { trangThai, batDau, thuHoach };
