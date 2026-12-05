// Tầng dữ liệu: bảng nhiem_vu và nhiem_vu_hoan_thanh
const db = require('../cau-hinh/ket-noi-db');

const danhSach = (nhom) => {
  if (nhom) {
    return db.prepare(
      'SELECT * FROM nhiem_vu WHERE nhom = ? AND kich_hoat = 1 ORDER BY thu_tu'
    ).all(nhom);
  }
  return db.prepare('SELECT * FROM nhiem_vu WHERE kich_hoat = 1 ORDER BY nhom, thu_tu').all();
};

const layTheoId = (id) => db.prepare('SELECT * FROM nhiem_vu WHERE id = ?').get(id);

// Toàn bộ nhiệm vụ kể cả đã tắt, phục vụ trang quản trị
const tatCa = () =>
  db.prepare('SELECT * FROM nhiem_vu ORDER BY nhom, thu_tu').all();

const daHoanThanh = (telegramId, id) =>
  Boolean(db.prepare('SELECT 1 FROM nhiem_vu_hoan_thanh WHERE telegram_id = ? AND nhiem_vu_id = ?').get(telegramId, id));

const ghiHoanThanh = (telegramId, id, dbNgoai) => {
  const d = dbNgoai || db;
  d.prepare(
    'INSERT OR IGNORE INTO nhiem_vu_hoan_thanh (telegram_id, nhiem_vu_id, thoi_diem) VALUES (?, ?, ?)'
  ).run(telegramId, id, Math.floor(Date.now() / 1000));
};

const tapHoanThanh = (telegramId) => {
  const rows = db.prepare('SELECT nhiem_vu_id FROM nhiem_vu_hoan_thanh WHERE telegram_id = ?').all(telegramId);
  return new Set(rows.map((r) => r.nhiem_vu_id));
};

const capKichHoat = (id, kichHoat) =>
  db.prepare('UPDATE nhiem_vu SET kich_hoat = ? WHERE id = ?').run(kichHoat ? 1 : 0, id);

module.exports = { danhSach, layTheoId, tatCa, daHoanThanh, ghiHoanThanh, tapHoanThanh, capKichHoat };
