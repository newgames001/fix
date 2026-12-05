// Bảng xếp hạng tổng hợp từ dữ liệu thật trong database
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');

const tenCua = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  return nc ? nc.ten_hien_thi : `ID ${telegramId}`;
};

const topMoiBan = () =>
  db.prepare(
    `SELECT nguoi_moi_gioi AS telegram_id, COUNT(*) AS score
     FROM nguoi_choi
     WHERE nguoi_moi_gioi IS NOT NULL
     GROUP BY nguoi_moi_gioi
     ORDER BY score DESC
     LIMIT 10`
  ).all().map((r) => ({ name: tenCua(r.telegram_id), score: r.score }));

const topXemVideo = () =>
  db.prepare(
    `SELECT telegram_id, COUNT(*) AS score
     FROM luot_quang_cao
     GROUP BY telegram_id
     ORDER BY score DESC
     LIMIT 10`
  ).all().map((r) => ({ name: tenCua(r.telegram_id), score: r.score }));

const bangXepHang = (loai) => (loai === 'video' ? topXemVideo() : topMoiBan());

module.exports = { bangXepHang };
