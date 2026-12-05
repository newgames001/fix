// Controller trang quản trị: mở bằng mã bí mật, duyệt đơn, quản giftcode và nhiệm vụ
const crypto = require('crypto');
const cauHinh = require('../cau-hinh/nap-moi-truong');
const { kyToken } = require('../dich-vu/vu-xac-thuc');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hGiftcode = require('../mo-hinh/h-giftcode');
const hNhiemVu = require('../mo-hinh/h-nhiem-vu');
const hAdmin = require('../mo-hinh/h-admin');
const vuRutTien = require('../dich-vu/vu-rut-tien');
const vuCauHinh = require('../dich-vu/vu-cau-hinh');
const db = require('../cau-hinh/ket-noi-db');
const { coTinhNang } = require('../cau-hinh/tinh-nang');
const { genMaGiftcode } = require('../tien-ich/sinh-ma');
const { traThanhCong, traLoi } = require('./dung-chung');

const bangNhau = (a, b) => {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

// Kiểm tra mã bí mật quản trị nhập tại ô GiftCode; đúng sẽ cấp JWT vai trò admin
const kiemTraMaBiMat = (req, res) => {
  const maNguoiNhap = String(req.body.ma || '').trim();
  if (!cauHinh.adminMaBiMat || !bangNhau(maNguoiNhap, cauHinh.adminMaBiMat)) {
    return res.status(401).json({
      thanhCong: false,
      maLoi: 'SAI_MA_BI_MAT',
      thongBao: 'Mã bí mật không đúng.'
    });
  }
  const token = kyToken({ sub: 'admin', ten: 'Quản trị', vaiTro: 'admin' });
  hAdmin.ghiNhatKy({ hanhDong: 'mo_ma_bi_mat', nguoiThucHien: 'admin' });
  traThanhCong(res, { token }, 'Mã quản trị hợp lệ, đang mở bảng điều khiển.');
};

const danhSachNguoiChoi = (req, res) => {
  traThanhCong(res, { danhSach: hNguoiChoi.danhSach(200) });
};

const danhSachDonRut = (req, res) => {
  traThanhCong(res, { danhSach: vuRutTien.danhSachChoDuyet() });
};

const xuLyDon = (req, res) => {
  try {
    const ketQua = vuRutTien.xuLyDon(
      req.body.maDon,
      req.body.ketQua,
      req.nguoiChoi.tenHienThi || 'admin',
      req.body.ghiChu
    );
    traThanhCong(res, ketQua, 'Đã cập nhật đơn rút.');
  } catch (loi) {
    traLoi(res, loi);
  }
};

const danhSachGiftcode = (req, res) => {
  traThanhCong(res, { danhSach: hGiftcode.danhSach() });
};

const taoGiftcode = (req, res) => {
  const ma = req.body.ma || genMaGiftcode();
  hGiftcode.them({
    ma,
    moTa: req.body.moTa || 'Giftcode do quản trị tạo',
    dau: Number(req.body.dau) || 0,
    tienXanh: Number(req.body.tienXanh) || 0,
    vnd: Number(req.body.vnd) || 0,
    ve: Number(req.body.ve) || 0,
    manh: Number(req.body.manh) || 0,
    tongLuot: Number(req.body.tongLuot) || 1,
    hanDen: req.body.hanDen || null
  });
  hAdmin.ghiNhatKy({ hanhDong: 'tao_giftcode', doiTuong: ma, nguoiThucHien: 'admin' });
  traThanhCong(res, { ma }, 'Đã tạo giftcode mới.');
};

const danhSachNhiemVu = (req, res) => {
  traThanhCong(res, { danhSach: hNhiemVu.tatCa() });
};

const capNhiemVu = (req, res) => {
  hNhiemVu.capKichHoat(req.body.id, Boolean(req.body.kichHoat));
  hAdmin.ghiNhatKy({ hanhDong: 'cap_nhiem_vu', doiTuong: req.body.id, chiTieu: String(req.body.kichHoat), nguoiThucHien: 'admin' });
  traThanhCong(res, { id: req.body.id, kichHoat: Boolean(req.body.kichHoat) });
};

const nhatKy = (req, res) => {
  traThanhCong(res, { nhatKy: hAdmin.nhatKy(100) });
};

const cauHinhTatCa = (req, res) => {
  traThanhCong(res, { cauHinh: vuCauHinh.tatCa() });
};

const datCauHinh = (req, res) => {
  const khoa = String(req.body.khoa || '').trim();
  const giaTri = String(req.body.giaTri ?? '').trim();
  const moTa = String(req.body.moTa || '').trim();
  if (!/^[a-zA-Z][a-zA-Z0-9_]{1,79}$/.test(khoa) || !giaTri || giaTri.length > 500) {
    return res.status(400).json({
      thanhCong: false,
      maLoi: 'CAU_HINH_KHONG_HOP_LE',
      thongBao: 'Khóa phải bắt đầu bằng chữ, chỉ gồm chữ/số/gạch dưới; giá trị không được để trống (tối đa 500 ký tự).'
    });
  }
  vuCauHinh.dat(khoa, giaTri, moTa || undefined);
  hAdmin.ghiNhatKy({ hanhDong: 'dat_cau_hinh', doiTuong: khoa, chiTieu: giaTri, nguoiThucHien: 'admin' });
  traThanhCong(res, { khoa, giaTri }, 'Đã lưu cấu hình vào database.');
};

// ===== Quỹ thanh toán Spin12 =====
const quySpin12 = (req, res) => {
  const quy = db.prepare("SELECT * FROM quy_game WHERE ma_game = 'spin12'").get();
  const lichSu = db.prepare("SELECT * FROM lich_su_quy_game WHERE ma_game = 'spin12' ORDER BY id DESC LIMIT 50").all();
  traThanhCong(res, { quy, lichSu, dangMo: coTinhNang('spin12') });
};

const bomQuySpin12 = (req, res) => {
  const soTien = Number(req.body.soTien);
  const ghiChu = String(req.body.ghiChu || '').trim().slice(0, 250);
  if (!Number.isSafeInteger(soTien) || soTien <= 0) {
    return res.status(400).json({ thanhCong: false, maLoi: 'SO_TIEN_KHONG_HOP_LE', thongBao: 'Số tiền bơm phải là số nguyên dương.' });
  }
  const thucHien = db.transaction(() => {
    const quy = db.prepare("SELECT so_du FROM quy_game WHERE ma_game = 'spin12'").get();
    const truoc = quy ? quy.so_du : 0;
    const sau = truoc + soTien;
    db.prepare(`UPDATE quy_game SET so_du = ?, tong_bom = tong_bom + ?,
      so_du_ban_dau = CASE WHEN so_du_ban_dau = 0 AND tong_bom = 0 AND tong_thu_cuoc = 0 AND tong_tra_thuong = 0 THEN ? ELSE so_du_ban_dau END,
      thoi_diem_cap_nhat = ? WHERE ma_game = 'spin12'`)
      .run(sau, soTien, sau, Math.floor(Date.now() / 1000));
    db.prepare(`INSERT INTO lich_su_quy_game (ma_game, loai, so_tien, so_du_truoc, so_du_sau, ghi_chu, nguoi_thuc_hien, thoi_diem)
      VALUES ('spin12', 'bom_quy', ?, ?, ?, ?, 'admin', ?)`)
      .run(soTien, truoc, sau, ghiChu || 'Admin bơm quỹ', Math.floor(Date.now() / 1000));
    hAdmin.ghiNhatKy({ hanhDong: 'bom_quy_spin12', doiTuong: 'spin12', chiTieu: `${soTien}; ${truoc} -> ${sau}; ${ghiChu}`, nguoiThucHien: 'admin' });
    return { soDu: sau };
  });
  traThanhCong(res, thucHien(), 'Đã bơm quỹ Spin12.');
};

const datTrangThaiSpin12 = (req, res) => {
  const bat = Boolean(req.body.bat);
  vuCauHinh.dat('spin12_bat', bat ? '1' : '0', 'Admin chủ động mở/đóng Spin 12 Con giáp');
  hAdmin.ghiNhatKy({ hanhDong: bat ? 'mo_spin12' : 'dong_spin12', doiTuong: 'spin12', chiTieu: bat ? 'Bật' : 'Đóng', nguoiThucHien: 'admin' });
  traThanhCong(res, { dangMo: bat }, bat ? 'Đã mở Spin12.' : 'Đã đóng Spin12.');
};

module.exports = {
  kiemTraMaBiMat,
  danhSachNguoiChoi,
  danhSachDonRut,
  xuLyDon,
  danhSachGiftcode,
  taoGiftcode,
  danhSachNhiemVu,
  capNhiemVu,
  nhatKy,
  cauHinhTatCa,
  datCauHinh,
  quySpin12,
  bomQuySpin12,
  datTrangThaiSpin12
};
