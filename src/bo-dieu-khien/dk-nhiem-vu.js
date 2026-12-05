// Controller nhiệm vụ chiến dịch
const { asyncHandler } = require('../middleware/xu-ly-loi');
const vuNhiemVu = require('../dich-vu/vu-nhiem-vu');
const { traThanhCong, traLoi } = require('./dung-chung');
const { dinhDangKhoiLuong } = require('../tien-ich/dinh-dang');

const danhSach = (req, res) => {
  traThanhCong(res, vuNhiemVu.danhSach(req.nguoiChoi.telegramId));
};

const kiemTra = asyncHandler(async (req, res) => {
  try {
    const ketQua = await vuNhiemVu.kiemTra(req.nguoiChoi.telegramId, req.body.nhiemVuId);
    traThanhCong(
      res,
      ketQua,
      `Hoàn thành! Nhận +${dinhDangKhoiLuong(ketQua.thuongDau, { soThapPhan: 0 })}`
    );
  } catch (loi) {
    traLoi(res, loi);
  }
});

module.exports = { danhSach, kiemTra };
