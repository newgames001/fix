// Tầng dữ liệu: bảng giftcode và lich_su_dung_code
const db = require('../cau-hinh/ket-noi-db');

const layTheoMa = (ma) => db.prepare('SELECT * FROM giftcode WHERE ma = ?').get(ma);

const daDungRoi = (telegramId, ma) =>
  Boolean(db.prepare('SELECT 1 FROM lich_su_dung_code WHERE telegram_id = ? AND ma = ?').get(telegramId, ma));

const ghiSuDung = (telegramId, ma, dbNgoai) => {
  const d = dbNgoai || db;
  d.prepare(
    'INSERT OR IGNORE INTO lich_su_dung_code (telegram_id, ma, thoi_diem) VALUES (?, ?, ?)'
  ).run(telegramId, ma, Math.floor(Date.now() / 1000));
};

const tangLuotDung = (ma, dbNgoai) => {
  const d = dbNgoai || db;
  d.prepare('UPDATE giftcode SET da_dung = da_dung + 1 WHERE ma = ?').run(ma);
};

const danhSach = () => db.prepare('SELECT * FROM giftcode ORDER BY ma').all();

const them = (duLieu, dbNgoai) => {
  const d = dbNgoai || db;
  d.prepare(
    `INSERT INTO giftcode
       (ma, mo_ta, dau, tien_xanh, vnd, ve, manh, tong_luot, han_den, kich_hoat)
     VALUES (@ma, @moTa, @dau, @tienXanh, @vnd, @ve, @manh, @tongLuot, @hanDen, 1)`
  ).run({
    ma: duLieu.ma,
    moTa: duLieu.moTa || null,
    dau: duLieu.dau || 0,
    tienXanh: duLieu.tienXanh || 0,
    vnd: duLieu.vnd || 0,
    ve: duLieu.ve || 0,
    manh: duLieu.manh || 0,
    tongLuot: duLieu.tongLuot || 1,
    hanDen: duLieu.hanDen || null
  });
};

const capKichHoat = (ma, kichHoat) =>
  db.prepare('UPDATE giftcode SET kich_hoat = ? WHERE ma = ?').run(kichHoat ? 1 : 0, ma);

module.exports = { layTheoMa, daDungRoi, ghiSuDung, tangLuotDung, danhSach, them, capKichHoat };
