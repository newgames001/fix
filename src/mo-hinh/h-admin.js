// Tầng dữ liệu: quản trị và nhật ký thao tác
const db = require('../cau-hinh/ket-noi-db');

const laAdmin = (telegramId) =>
  Boolean(db.prepare('SELECT 1 FROM quan_tri WHERE telegram_id = ?').get(telegramId));

const themNguoi = (telegramId, tenDangNhap) =>
  db.prepare(
    'INSERT OR IGNORE INTO quan_tri (telegram_id, ten_dang_nhap, thoi_diem_tao) VALUES (?, ?, ?)'
  ).run(telegramId, tenDangNhap, Math.floor(Date.now() / 1000));

const ghiNhatKy = (duLieu) =>
  db.prepare(
    `INSERT INTO nhat_ky_quan_tri (hanh_dong, doi_tuong, chi_tieu, nguoi_thuc_hien, thoi_diem)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    duLieu.hanhDong,
    duLieu.doiTuong || null,
    duLieu.chiTieu || null,
    duLieu.nguoiThucHien || null,
    Math.floor(Date.now() / 1000)
  );

const nhatKy = (gioiHan = 50) =>
  db.prepare('SELECT * FROM nhat_ky_quan_tri ORDER BY id DESC LIMIT ?').all(gioiHan);

module.exports = { laAdmin, themNguoi, ghiNhatKy, nhatKy };
