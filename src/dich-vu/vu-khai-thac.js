// Logic gia công chu kỳ 3 giờ: server tính sản lượng theo mốc thời gian, không tin timer client
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const giaoDich = require('./vu-giao-dich');
const hangSo = require('../cau-hinh/hang-so-game');
const { nowSec, lamTronDau } = require('../tien-ich/dinh-dang');
const { loi } = require('../tien-ich/loi-nghiep-vu');

// Tính buffer thành phẩm (g) theo thời gian thực kể từ mốc bắt đầu trên server
const tinhBufferTheoThoiGian = (nc) => {
  if (!nc.dang_khai_thac) {
    return { buffer: nc.buffer_dao, conLaiChuKy: 0, dayKho: false, hetChuKy: false };
  }
  const bayGio = nowSec();
  const thoiDiemBatDau = nc.thoi_diem_bat_dau || bayGio;
  const thoiGianDaQua = Math.max(0, bayGio - thoiDiemBatDau);
  const tocDoGiay = nc.toc_do_gio / 3600;
  const buffer = Math.min(nc.suc_chua, nc.buffer_dao + tocDoGiay * thoiGianDaQua);
  const conLaiChuKy = Math.max(0, hangSo.soGiaChuKy - thoiGianDaQua);
  return {
    buffer,
    conLaiChuKy,
    dayKho: buffer >= nc.suc_chua,
    hetChuKy: conLaiChuKy <= 0
  };
};

const layTrangThai = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  const tt = tinhBufferTheoThoiGian(nc);
  const hoanThanh = Boolean(nc.hoan_thanh_chu_ky) || tt.dayKho || tt.hetChuKy;
  return {
    dangKhaiThac: Boolean(nc.dang_khai_thac),
    hoanThanh,
    buffer: lamTronDau(tt.buffer),
    tocDoGio: nc.toc_do_gio,
    sucChua: nc.suc_chua,
    conLaiChuKy: tt.conLaiChuKy,
    dayKho: tt.dayKho
  };
};

const batDau = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  if (nc.dang_khai_thac) throw loi('Máy gia công đang chạy, không thể khởi động lại.', 'DANG_CHAY', 400);
  hNguoiChoi.capNhat(telegramId, {
    dang_khai_thac: 1,
    hoan_thanh_chu_ky: 0,
    thoi_diem_bat_dau: nowSec(),
    buffer_dao: 0
  });
  return layTrangThai(telegramId);
};

const thuHoach = (telegramId) => {
  const ketQua = db.transaction(() => {
    const nc = hNguoiChoi.timTheoId(telegramId);
    const tt = tinhBufferTheoThoiGian(nc);
    const thuHoach = lamTronDau(tt.buffer);

    hNguoiChoi.capNhat(telegramId, {
      dau: nc.dau + thuHoach,
      dang_khai_thac: 0,
      hoan_thanh_chu_ky: 0,
      buffer_dao: 0,
      thoi_diem_bat_dau: null
    });

    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'khai_thac',
      moTa: 'Xuất kho thành phẩm chu kỳ',
      dauThayDoi: thuHoach,
      soDuDau: nc.dau + thuHoach
    }, db);

    return thuHoach;
  })();

  return { thuHoach: ketQua, trangThai: layTrangThai(telegramId) };
};

module.exports = { layTrangThai, batDau, thuHoach, tinhBufferTheoThoiGian };
