// Controller đổi mã quà tặng
const vuGiftcode = require('../dich-vu/vu-giftcode');
const { traThanhCong, traLoi } = require('./dung-chung');

const doiMa = (req, res) => {
  try {
    const ketQua = vuGiftcode.doiMa(req.nguoiChoi.telegramId, req.body.ma);
    traThanhCong(res, ketQua, ketQua.moTa || 'Đổi mã quà tặng thành công!');
  } catch (loi) {
    traLoi(res, loi);
  }
};

module.exports = { doiMa };
