// Tầng dữ liệu: thông tin ngân hàng đã mã hóa của từng người chơi
const db = require('../cau-hinh/ket-noi-db');

const lay = (telegramId) =>
  db.prepare('SELECT * FROM ngan_hang_nguoi_choi WHERE telegram_id = ?').get(telegramId);

const luu = (duLieu) =>
  db.prepare(
    `INSERT INTO ngan_hang_nguoi_choi
       (telegram_id, ten_chu_ma_hoa, so_tk_ma_hoa, ngan_hang, thoi_diem_cap_nhat)
     VALUES (@telegramId, @tenChu, @soTk, @nganHang, @thoiDiem)
     ON CONFLICT(telegram_id) DO UPDATE SET
       ten_chu_ma_hoa = excluded.ten_chu_ma_hoa,
       so_tk_ma_hoa = excluded.so_tk_ma_hoa,
       ngan_hang = excluded.ngan_hang,
       thoi_diem_cap_nhat = excluded.thoi_diem_cap_nhat`
  ).run(duLieu);

module.exports = { lay, luu };
