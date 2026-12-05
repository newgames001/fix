// Giới hạn tần suất request: chống spam, brute-force giftcode và lạm dụng thưởng
const rateLimit = require('express-rate-limit');

const khoiTao = (thoiGianGiay, soLanToiDa, maLoi) => rateLimit({
  windowMs: thoiGianGiay * 1000,
  max: soLanToiDa,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({
    thanhCong: false,
    maLoi,
    thongBao: 'Thao tác quá nhanh, vui lòng chờ một lát rồi thử lại.'
  })
});

const gioiHanChung = khoiTao(60, 120, 'QUA_NHIEU_YEU_CAU');
const gioiHanGiftcode = khoiTao(60, 8, 'QUA_NHIEU_CODE');
const gioiHanCuocSpin = khoiTao(60, 90, 'QUA_NHIEU_LUOT_CUOC');
const gioiHanQuangCao = khoiTao(60, 10, 'QUA_NHIEU_LUOT_AD');
const gioiHanRutTien = khoiTao(60, 5, 'QUA_NHIEU_YEU_CAU_RUT');

module.exports = {
  gioiHanChung,
  gioiHanGiftcode,
  gioiHanCuocSpin,
  gioiHanQuangCao,
  gioiHanRutTien
};
