// Khởi tạo kết nối SQLite và nạp cấu trúc bảng lần đầu
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const duongDanGoc = path.join(__dirname, '..', '..');
// DB_PATH cho phép trỏ tới ổ đĩa bền (ví dụ Render Disk gắn tại /var/data); mặc định lưu trong thư mục database/
const duongDanDb = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(duongDanGoc, 'database', 'du-lieu.db');
fs.mkdirSync(path.dirname(duongDanDb), { recursive: true });

const db = new Database(duongDanDb);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const duongDanSchema = path.join(duongDanGoc, 'database', 'schema.sql');
const noiDungSchema = fs.readFileSync(duongDanSchema, 'utf8');
db.exec(noiDungSchema);

// Nâng cấp an toàn cho database đã tồn tại từ các phiên bản trước.
const cotQuySpin = new Set(db.prepare('PRAGMA table_info(quy_game)').all().map((c) => c.name));
if (!cotQuySpin.has('tong_thu_cuoc')) {
  db.exec('ALTER TABLE quy_game ADD COLUMN tong_thu_cuoc REAL NOT NULL DEFAULT 0');
  // Bù lại doanh thu cược còn lưu được trong lịch sử cũ để số dư quỹ không bị hụt.
  // Các phiên đã bị dọn khỏi lịch sử thì không thể khôi phục chính xác.
  const daThuTrongLichSu = db.prepare('SELECT COALESCE(SUM(tong_cuoc), 0) AS tong FROM lich_su_spin').get().tong;
  const daThuPhienDangMo = db.prepare(`SELECT COALESCE(SUM(c.so_tien), 0) AS tong
    FROM cuoc_spin c LEFT JOIN phien_spin p ON p.phien = c.phien
    WHERE COALESCE(p.da_tat_toan, 0) = 0`).get().tong;
  const buLai = Number(daThuTrongLichSu || 0) + Number(daThuPhienDangMo || 0);
  if (buLai > 0) {
    db.prepare("UPDATE quy_game SET so_du = so_du + ?, tong_thu_cuoc = tong_thu_cuoc + ? WHERE ma_game = 'spin12'")
      .run(buLai, buLai);
  }
}
if (!cotQuySpin.has('tong_hoan_cuoc')) {
  db.exec('ALTER TABLE quy_game ADD COLUMN tong_hoan_cuoc REAL NOT NULL DEFAULT 0');
}
if (!cotQuySpin.has('so_du_ban_dau')) {
  // Nếu chưa có giao dịch quỹ, số dư hiện tại chính là số dư ban đầu.
  // Nếu đã có lịch sử, giữ NULL để dịch vụ khôi phục từ sổ cái thay vì đoán.
  db.exec('ALTER TABLE quy_game ADD COLUMN so_du_ban_dau REAL');
  db.exec(`UPDATE quy_game SET so_du_ban_dau = so_du
    WHERE ma_game = 'spin12' AND tong_bom = 0 AND tong_thu_cuoc = 0 AND tong_tra_thuong = 0`);
}

module.exports = db;
