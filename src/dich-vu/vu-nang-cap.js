// Nâng cấp Máy Gia Công và Kho Thành Phẩm: kiểm tra số dư và trừ tài nguyên trong transaction
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const giaoDich = require('./vu-giao-dich');
const hangSo = require('../cau-hinh/hang-so-game');
const { loi } = require('../tien-ich/loi-nghiep-vu');

const giaKhoTheoCap = (loKho) =>
  loKho === 1 ? hangSo.giaKhoDauTien : hangSo.giaKhoDauTien + (loKho - 1) * hangSo.buocGiaKho;

const mucTieuKhoTheoCap = (loKho, sucChuaHienTai) =>
  loKho === 1 ? hangSo.khoMucTieuDauTien : sucChuaHienTai + hangSo.buocThemSucChua;

const nangMayDao = (telegramId) =>
  db.transaction(() => {
    const nc = hNguoiChoi.timTheoId(telegramId);
    if (nc.tien_xanh < hangSo.giaMayDao) {
      throw loi('Không đủ Điểm Thợ để nâng cấp Máy Gia Công.', 'THIEU_TIEN_XANH', 400);
    }
    const capMoi = nc.lo_may_dao + 1;
    hNguoiChoi.capNhat(telegramId, {
      tien_xanh: nc.tien_xanh - hangSo.giaMayDao,
      lo_may_dao: capMoi,
      toc_do_gio: nc.toc_do_gio + hangSo.buocTangTocDo
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'nang_cap',
      moTa: `Nâng Máy Gia Công Lv.${capMoi}`,
      tienXanhThayDoi: -hangSo.giaMayDao,
      soDuDau: nc.dau
    }, db);
    return hNguoiChoi.timTheoId(telegramId);
  })();

const nangKho = (telegramId) =>
  db.transaction(() => {
    const nc = hNguoiChoi.timTheoId(telegramId);
    const gia = giaKhoTheoCap(nc.lo_kho);
    if (nc.dau < gia) {
      throw loi('Không đủ thành phẩm (g) để nâng cấp kho.', 'THIEU_DAU', 400);
    }
    const sucChuaMoi = mucTieuKhoTheoCap(nc.lo_kho, nc.suc_chua);
    const capMoi = nc.lo_kho + 1;
    hNguoiChoi.capNhat(telegramId, {
      dau: nc.dau - gia,
      suc_chua: sucChuaMoi,
      lo_kho: capMoi
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'nang_cap',
      moTa: `Nâng Kho Thành Phẩm Lv.${capMoi}`,
      dauThayDoi: -gia,
      soDuDau: nc.dau - gia
    }, db);
    return hNguoiChoi.timTheoId(telegramId);
  })();

const thongSoHienTai = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  return {
    loMayDao: nc.lo_may_dao,
    tocDoGio: nc.toc_do_gio,
    giaMayDao: hangSo.giaMayDao,
    buocTocDo: hangSo.buocTangTocDo,
    loKho: nc.lo_kho,
    sucChua: nc.suc_chua,
    giaKho: giaKhoTheoCap(nc.lo_kho),
    mucTieuKho: mucTieuKhoTheoCap(nc.lo_kho, nc.suc_chua)
  };
};

module.exports = { nangMayDao, nangKho, thongSoHienTai, giaKhoTheoCap };
