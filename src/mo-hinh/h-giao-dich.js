// Tầng dữ liệu: sổ giao dịch bất biến, hỗ trợ truyền transaction bên ngoài
const dbMacDinh = require('../cau-hinh/ket-noi-db');

const them = (duLieu, dbNgoai) => {
  const db = dbNgoai || dbMacDinh;
  return db.prepare(
    `INSERT INTO giao_dich
       (telegram_id, loai, mo_ta, dau_thay_doi, tien_xanh_thay_doi, vnd_thay_doi, so_du_dau, thoi_diem, tham_chieu)
     VALUES (@telegramId, @loai, @moTa, @dauThayDoi, @tienXanhThayDoi, @vndThayDoi, @soDuDau, @thoiDiem, @thamChieu)`
  ).run({
    telegramId: duLieu.telegramId,
    loai: duLieu.loai,
    moTa: duLieu.moTa || '',
    dauThayDoi: duLieu.dauThayDoi || 0,
    tienXanhThayDoi: duLieu.tienXanhThayDoi || 0,
    vndThayDoi: duLieu.vndThayDoi || 0,
    soDuDau: duLieu.soDuDau || 0,
    thoiDiem: duLieu.thoiDiem || Math.floor(Date.now() / 1000),
    thamChieu: duLieu.thamChieu || null
  });
};

const danhSachCuaNguoi = (telegramId, gioiHan = 20) =>
  dbMacDinh
    .prepare('SELECT * FROM giao_dich WHERE telegram_id = ? ORDER BY id DESC LIMIT ?')
    .all(telegramId, gioiHan);

module.exports = { them, danhSachCuaNguoi };
