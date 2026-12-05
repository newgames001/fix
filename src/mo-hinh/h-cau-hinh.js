// Tầng dữ liệu: bảng cau_hinh_he_thong
const db = require('../cau-hinh/ket-noi-db');

const lay = (khoa) => {
  const dong = db.prepare('SELECT gia_tri FROM cau_hinh_he_thong WHERE khoa = ?').get(khoa);
  return dong ? dong.gia_tri : null;
};

const layTatCa = () => db.prepare('SELECT * FROM cau_hinh_he_thong ORDER BY khoa').all();

const dat = (khoa, giaTri, moTa) =>
  db.prepare(
    `INSERT INTO cau_hinh_he_thong (khoa, gia_tri, mo_ta)
     VALUES (?, ?, ?)
     ON CONFLICT(khoa) DO UPDATE SET
       gia_tri = excluded.gia_tri,
       mo_ta = COALESCE(excluded.mo_ta, cau_hinh_he_thong.mo_ta)`
  ).run(khoa, String(giaTri), moTa || null);

const soNguyen = (khoa, macDinh = 0) => {
  const giaTri = Number(lay(khoa));
  return Number.isFinite(giaTri) ? giaTri : macDinh;
};

module.exports = { lay, layTatCa, dat, soNguyen };
