// Tầng dữ liệu Spin 12 Con giáp: phiên, cược, lịch sử; chỉ dùng truy vấn tham số hóa
const db = require('../cau-hinh/ket-noi-db');

const bayGio = () => Math.floor(Date.now() / 1000);

const timPhien = (phien) => db.prepare('SELECT * FROM phien_spin WHERE phien = ?').get(phien);

const themPhien = (phien, ketQua) =>
  db.prepare('INSERT OR IGNORE INTO phien_spin (phien, ket_qua, thoi_diem) VALUES (?, ?, ?)')
    .run(phien, ketQua.join(','), bayGio());

const cuocCuaNguoi = (telegramId, phien) =>
  db.prepare('SELECT cua, so_tien FROM cuoc_spin WHERE telegram_id = ? AND phien = ?').all(telegramId, phien);

const tongCuocTheoCua = (phien) =>
  db.prepare('SELECT cua, SUM(so_tien) AS tong FROM cuoc_spin WHERE phien = ? GROUP BY cua').all(phien);

const congCuoc = (telegramId, phien, cua, soTien) =>
  db.prepare(
    `INSERT INTO cuoc_spin (telegram_id, phien, cua, so_tien) VALUES (?, ?, ?, ?)
     ON CONFLICT (telegram_id, phien, cua) DO UPDATE SET so_tien = so_tien + excluded.so_tien`
  ).run(telegramId, phien, cua, soTien);

const xoaCuocNguoi = (telegramId, phien) =>
  db.prepare('DELETE FROM cuoc_spin WHERE telegram_id = ? AND phien = ?').run(telegramId, phien);

// Phiên gần nhất trước phiên hiện tại mà người chơi có đặt cược (dùng cho "Cược lại")
const cuocPhienTruoc = (telegramId, truocPhien) => {
  const dong = db.prepare(
    'SELECT MAX(phien) AS phien FROM cuoc_spin WHERE telegram_id = ? AND phien < ?'
  ).get(telegramId, truocPhien);
  if (!dong || dong.phien == null) return [];
  return cuocCuaNguoi(telegramId, dong.phien);
};

// Tất toán dựa trên bảng phiên, không dựa vào bảng cược: phiên 0 cược vẫn phải chốt.
const phienChuaTatToan = (toiPhien) =>
  db.prepare(
    `SELECT phien FROM phien_spin
     WHERE phien <= ? AND COALESCE(da_tat_toan, 0) = 0
     ORDER BY phien`
  ).all(toiPhien).map((d) => d.phien);

const cuocTatCaTrongPhien = (phien) =>
  db.prepare('SELECT telegram_id, cua, so_tien FROM cuoc_spin WHERE phien = ?').all(phien);

const danhDauTatToan = (phien, tongCuoc, tongTra) => db.transaction(() => {
  const capNhat = db.prepare(`UPDATE phien_spin
    SET da_tat_toan = 1, tong_cuoc = ?, tong_tra = ?
    WHERE phien = ? AND COALESCE(da_tat_toan, 0) = 0`).run(tongCuoc, tongTra, phien);
  // Chỉ tăng đúng một lần, cùng transaction với dấu tất toán.
  if (capNhat.changes > 0) {
    db.prepare('UPDATE spin12_bo_dem SET so_phien_hoan_thanh = so_phien_hoan_thanh + 1 WHERE id = 1').run();
  }
})();

const demPhienDaHoanThanh = () => {
  const dong = db.prepare('SELECT so_phien_hoan_thanh FROM spin12_bo_dem WHERE id = 1').get();
  return dong ? Number(dong.so_phien_hoan_thanh) : 0;
};

const themLichSu = (d) =>
  db.prepare(
    `INSERT OR IGNORE INTO lich_su_spin (telegram_id, phien, ket_qua, tong_cuoc, tong_tra, thang_thua, thoi_diem)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(d.telegramId, d.phien, d.ketQua, d.tongCuoc, d.tongTra, d.tongTra - d.tongCuoc, bayGio());

const lichSuNguoi = (telegramId, gioiHan) =>
  db.prepare('SELECT * FROM lich_su_spin WHERE telegram_id = ? ORDER BY phien DESC LIMIT ?').all(telegramId, gioiHan);

// Lịch sử phiên chung: bao gồm cả phiên không có bất kỳ người đặt cược nào.
const lichSuPhienChung = (gioiHan) =>
  db.prepare('SELECT * FROM phien_spin ORDER BY phien DESC LIMIT ?').all(gioiHan);

const lichSuMotPhien = (telegramId, phien) =>
  db.prepare('SELECT * FROM lich_su_spin WHERE telegram_id = ? AND phien = ?').get(telegramId, phien);

// Dọn phiên và cược cũ đã tất toán; lịch sử từng người (lich_su_spin) được giữ riêng
const donDep = (truocPhien) => {
  db.prepare('DELETE FROM cuoc_spin WHERE phien < ? AND phien IN (SELECT phien FROM phien_spin WHERE da_tat_toan = 1)').run(truocPhien);
  db.prepare('DELETE FROM phien_spin WHERE phien < ? AND da_tat_toan = 1').run(truocPhien);
};

module.exports = {
  timPhien, themPhien, cuocCuaNguoi, tongCuocTheoCua, congCuoc, xoaCuocNguoi, cuocPhienTruoc,
  phienChuaTatToan, cuocTatCaTrongPhien, danhDauTatToan, demPhienDaHoanThanh, themLichSu, lichSuNguoi, lichSuPhienChung, lichSuMotPhien, donDep
};
