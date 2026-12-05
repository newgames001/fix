// Tầng dữ liệu: bảng nguoi_choi, chỉ dùng truy vấn tham số hóa
const db = require('../cau-hinh/ket-noi-db');

const cotChoPhep = new Set([
  'ten_hien_thi', 'cap', 'exp', 'max_exp', 'dau', 'tien_xanh', 'vnd_noi_bo',
  'lo_may_dao', 'toc_do_gio', 'lo_kho', 'suc_chua', 've', 'manh', 'hop_bi_an',
  'ma_gioi_thieu', 'nguoi_moi_gioi', 'thoi_diem_bat_dau', 'dang_khai_thac',
  'hoan_thanh_chu_ky', 'buffer_dao', 'thoi_diem_ad_cuoi'
]);

const timTheoId = (telegramId) =>
  db.prepare('SELECT * FROM nguoi_choi WHERE telegram_id = ?').get(telegramId);

const taoMoi = ({ telegramId, tenHienThi, maGioiThieu, nguoiMoiGioi }) => {
  const thoiDiem = Math.floor(Date.now() / 1000);
  db.prepare(
    `INSERT INTO nguoi_choi
       (telegram_id, ten_hien_thi, ma_gioi_thieu, nguoi_moi_gioi, thoi_diem_tao, thoi_diem_cap_nhat)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(telegramId, tenHienThi, maGioiThieu, nguoiMoiGioi || null, thoiDiem, thoiDiem);
  return timTheoId(telegramId);
};

const capNhat = (telegramId, duLieu) => {
  const khoa = Object.keys(duLieu).filter((k) => cotChoPhep.has(k));
  if (khoa.length === 0) return timTheoId(telegramId);

  const phanDat = khoa.map((k) => `${k} = @${k}`).join(', ');
  db.prepare(
    `UPDATE nguoi_choi SET ${phanDat}, thoi_diem_cap_nhat = @thoi_diem_cap_nhat
     WHERE telegram_id = @telegram_id`
  ).run({ ...duLieu, telegram_id: telegramId, thoi_diem_cap_nhat: Math.floor(Date.now() / 1000) });
  return timTheoId(telegramId);
};

const danhSach = (gioiHan = 50, boQua = 0) =>
  db.prepare('SELECT * FROM nguoi_choi ORDER BY thoi_diem_tao DESC LIMIT ? OFFSET ?').all(gioiHan, boQua);

const demNguoiChoi = () => db.prepare('SELECT COUNT(*) AS tong FROM nguoi_choi').get().tong;

module.exports = { timTheoId, taoMoi, capNhat, danhSach, demNguoiChoi };
