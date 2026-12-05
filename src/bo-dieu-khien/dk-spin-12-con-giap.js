// Controller Spin 12 Con giáp: chỉ nhận yêu cầu, mọi quyết định (kết quả, thưởng, hạn mức) nằm ở tầng dịch vụ
const vuSpin = require('../dich-vu/vu-spin-12-con-giap');
const { traThanhCong, traLoi } = require('./dung-chung');
const { dinhDangKhoiLuong } = require('../tien-ich/dinh-dang');

const boBoc = (xuLy, thongBao) => (req, res) => {
  try {
    const ketQua = xuLy(req);
    traThanhCong(res, ketQua, typeof thongBao === 'function' ? thongBao(req) : thongBao);
  } catch (loi) {
    traLoi(res, loi);
  }
};

const trangThai = boBoc((req) => vuSpin.trangThai(req.nguoiChoi.telegramId));

const datCuoc = (req, res) => {
  try {
    const kq = vuSpin.datCuoc(req.nguoiChoi.telegramId, req.body.cua, req.body.soTien);
    const vuaDat = dinhDangKhoiLuong(kq.vuaDat, { soThapPhan: 0 });
    const tongDaDat = dinhDangKhoiLuong(kq.tongDaDat, { soThapPhan: 0 });
    const biGioiHan = kq.vuaDat < req.body.soTien;
    traThanhCong(res, kq, `Bạn vừa đặt ${vuaDat}${biGioiHan ? ' (đã chạm giới hạn)' : ''} • Tổng đã đặt ${tongDaDat}`);
  } catch (loi) {
    traLoi(res, loi);
  }
};

const xoaCuoc = boBoc((req) => vuSpin.xoaCuoc(req.nguoiChoi.telegramId), 'Đã xóa cược và hoàn tiền.');

const cuocLai = boBoc((req) => vuSpin.cuocLai(req.nguoiChoi.telegramId), 'Đã cược lại.');

const lichSu = boBoc((req) => vuSpin.lichSu(req.nguoiChoi.telegramId));

module.exports = { trangThai, datCuoc, xoaCuoc, cuocLai, lichSu };
