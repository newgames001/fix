// Controller nhận thưởng xem quảng cáo
const vuQuangCao = require('../dich-vu/vu-quang-cao');
const { traThanhCong, traLoi } = require('./dung-chung');
const { dinhDangKhoiLuong } = require('../tien-ich/dinh-dang');

const nhanThuong = (req, res) => {
  try {
    const ketQua = vuQuangCao.nhanThuong(req.nguoiChoi.telegramId, req.body.impressionId);
    traThanhCong(res, ketQua, `Nhận thưởng +${dinhDangKhoiLuong(ketQua.thuongDau, { soThapPhan: 0 })} & ${ketQua.thuongManh} Mảnh!`);
  } catch (loi) {
    traLoi(res, loi);
  }
};

const trangThaiCooldown = (req, res) => {
  traThanhCong(res, vuQuangCao.trangThaiCooldown(req.nguoiChoi.telegramId));
};

module.exports = { nhanThuong, trangThaiCooldown };
