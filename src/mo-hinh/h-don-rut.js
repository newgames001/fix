// Tầng dữ liệu: bảng don_rut theo dõi đơn rút thủ công
const db = require('../cau-hinh/ket-noi-db');

const them = (duLieu) =>
  db.prepare(
    `INSERT INTO don_rut
       (ma_don, telegram_id, so_tien, ten_chu_ma_hoa, so_tk_ma_hoa, ngan_hang,
        trang_thai, noi_giu_cho, id_idempotency, thoi_diem_tao)
     VALUES (@maDon, @telegramId, @soTien, @tenChuMaHoa, @soTkMaHoa, @nganHang,
        'cho_duyet', @noiGiuCho, @idIdempotency, @thoiDiem)`
  ).run({
    maDon: duLieu.maDon,
    telegramId: duLieu.telegramId,
    soTien: duLieu.soTien,
    tenChuMaHoa: duLieu.tenChuMaHoa,
    soTkMaHoa: duLieu.soTkMaHoa,
    nganHang: duLieu.nganHang || 'VCB',
    noiGiuCho: duLieu.noiGiuCho,
    idIdempotency: duLieu.idIdempotency || null,
    thoiDiem: duLieu.thoiDiem || Math.floor(Date.now() / 1000)
  });

const layTheoMa = (maDon) => db.prepare('SELECT * FROM don_rut WHERE ma_don = ?').get(maDon);

const layTheoIdempotency = (khoa) =>
  db.prepare('SELECT * FROM don_rut WHERE id_idempotency = ?').get(khoa);

const layCuaNguoi = (telegramId) =>
  db.prepare('SELECT * FROM don_rut WHERE telegram_id = ? ORDER BY id DESC').all(telegramId);

const layChoDuyet = () =>
  db.prepare("SELECT * FROM don_rut WHERE trang_thai = 'cho_duyet' ORDER BY id ASC").all();

const layTatCa = (gioiHan = 100) =>
  db.prepare('SELECT * FROM don_rut ORDER BY id DESC LIMIT ?').all(gioiHan);

const coDonChoDuyet = (telegramId) =>
  db
    .prepare("SELECT COUNT(*) AS tong FROM don_rut WHERE telegram_id = ? AND trang_thai = 'cho_duyet'")
    .get(telegramId).tong;

const capTrangThai = (maDon, trangThai, extra = {}) =>
  db.prepare(
    `UPDATE don_rut
       SET trang_thai = @trangThai,
           nguoi_duyet = @nguoiDuyet,
           thoi_diem_xu_ly = @thoiDiemXuLy,
           ghi_chu = @ghiChu
     WHERE ma_don = @maDon`
  ).run({
    trangThai,
    nguoiDuyet: extra.nguoiDuyet || null,
    thoiDiemXuLy: extra.thoiDiemXuLy || Math.floor(Date.now() / 1000),
    ghiChu: extra.ghiChu || null,
    maDon
  });

module.exports = {
  them, layTheoMa, layTheoIdempotency, layCuaNguoi, layChoDuyet, layTatCa, coDonChoDuyet, capTrangThai
};
