// Tầng dữ liệu: lượt xem quảng cáo, chống trùng impression_id
const db = require('../cau-hinh/ket-noi-db');

const daXemImpression = (impressionId) =>
  Boolean(db.prepare('SELECT 1 FROM luot_quang_cao WHERE impression_id = ?').get(impressionId));

const them = (duLieu) =>
  db.prepare(
    `INSERT INTO luot_quang_cao (telegram_id, impression_id, dau_thuong, manh_thuong, thoi_diem)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    duLieu.telegramId,
    duLieu.impressionId,
    duLieu.dauThuong || 0,
    duLieu.manhThuong || 0,
    duLieu.thoiDiem || Math.floor(Date.now() / 1000)
  );

const demTheoNguoi = (telegramId) =>
  db.prepare('SELECT COUNT(*) AS tong FROM luot_quang_cao WHERE telegram_id = ?').get(telegramId).tong;

module.exports = { daXemImpression, them, demTheoNguoi };
