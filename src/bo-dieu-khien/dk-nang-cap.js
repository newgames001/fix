// Controller nâng cấp Máy Gia Công và Kho Thành Phẩm
const vuNangCap = require('../dich-vu/vu-nang-cap');
const { traThanhCong, traLoi } = require('./dung-chung');
const { dinhDangKhoiLuong } = require('../tien-ich/dinh-dang');

const thongSo = (req, res) => {
  traThanhCong(res, vuNangCap.thongSoHienTai(req.nguoiChoi.telegramId));
};

const nangMayDao = (req, res) => {
  try {
    const hoSo = vuNangCap.nangMayDao(req.nguoiChoi.telegramId);
    traThanhCong(res, hoSo, `Nâng Máy Gia Công Lv.${hoSo.lo_may_dao} (${dinhDangKhoiLuong(hoSo.toc_do_gio, { soThapPhan: 0 })}/giờ)!`);
  } catch (loi) {
    traLoi(res, loi);
  }
};

const nangKho = (req, res) => {
  try {
    const hoSo = vuNangCap.nangKho(req.nguoiChoi.telegramId);
    traThanhCong(res, hoSo, `Đã nâng kho thành phẩm lên ${dinhDangKhoiLuong(hoSo.suc_chua, { soThapPhan: 0 })}!`);
  } catch (loi) {
    traLoi(res, loi);
  }
};

module.exports = { thongSo, nangMayDao, nangKho };
