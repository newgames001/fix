// Controller tài chính: quy đổi, liên kết ngân hàng, tạo đơn rút thủ công
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const vuQuyDoi = require('../dich-vu/vu-quy-doi');
const vuRutTien = require('../dich-vu/vu-rut-tien');
const vuCauHinh = require('../dich-vu/vu-cau-hinh');
const hangSo = require('../cau-hinh/hang-so-game');
const { traThanhCong, traLoi } = require('./dung-chung');

const tongQuan = (req, res) => {
  const nc = hNguoiChoi.timTheoId(req.nguoiChoi.telegramId);
  traThanhCong(res, {
    dau: nc.dau,
    vndNoiBo: nc.vnd_noi_bo,
    goiQuyDoi: vuCauHinh.layGoiQuyDoi(),
    tyGia: vuCauHinh.layTyGia(),
    menhGiaRut: hangSo.menhGiaRut,
    thongTinBank: vuRutTien.thongTinNganHang(req.nguoiChoi.telegramId),
    lichSu: vuRutTien.lichSuCuaNguoi(req.nguoiChoi.telegramId)
  });
};

const quyDoi = (req, res) => {
  try {
    const ketQua = vuQuyDoi.quyDoi(req.nguoiChoi.telegramId, req.body.chiSoGoi);
    traThanhCong(res, ketQua, `Quy đổi thành công +${ketQua.vndMoi.toLocaleString('en-US')} VND!`);
  } catch (loi) {
    traLoi(res, loi);
  }
};

const lienKetBank = (req, res) => {
  try {
    const ketQua = vuRutTien.lienKet(req.nguoiChoi.telegramId, {
      chuTaiKhoan: req.body.chuTaiKhoan,
      soTaiKhoan: req.body.soTaiKhoan
    });
    traThanhCong(res, ketQua, 'Đã liên kết VCB thành công! Hãy chọn mệnh giá rút.');
  } catch (loi) {
    traLoi(res, loi);
  }
};

const thongTinBank = (req, res) => {
  traThanhCong(res, vuRutTien.thongTinNganHang(req.nguoiChoi.telegramId));
};

const taoDon = (req, res) => {
  try {
    const ketQua = vuRutTien.taoDon(req.nguoiChoi.telegramId, {
      soTien: req.body.soTien,
      idIdempotency: req.body.idIdempotency
    });
    traThanhCong(res, ketQua, 'Đã gửi lệnh rút, chờ quản trị duyệt.');
  } catch (loi) {
    traLoi(res, loi);
  }
};

const lichSu = (req, res) => {
  traThanhCong(res, { lichSu: vuRutTien.lichSuCuaNguoi(req.nguoiChoi.telegramId) });
};

module.exports = { tongQuan, quyDoi, lienKetBank, thongTinBank, taoDon, lichSu };
