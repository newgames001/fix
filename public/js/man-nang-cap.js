// Màn hình Nâng cấp: Máy Gia Công và Kho Thành Phẩm
import api from './goi-api.js';
import { hienThiToast, taiLaiHoSo, dangKySauMo, dinhDangKhoiLuong } from './giao-dien.js';

// Tốc độ gia công hiển thị thống nhất theo đơn vị Gói/h.
const tocDoTaiChinh = (soG) => `${dinhDangKhoiLuong(soG, { soThapPhan: 0 })}/h`;

const hienThongSo = async () => {
  try {
    const ts = await api.get('/game/nang-cap/thong-so');
    const gan = (id, giaTri) => {
      const el = document.getElementById(id);
      if (el) el.textContent = giaTri;
    };
    gan('up-stat-lv', `Lv.${ts.loMayDao}`);
    gan('up-stat-cap-lv', `Lv.${ts.loKho}`);
    gan('up-stat-rate', `${dinhDangKhoiLuong(ts.tocDoGio, { soThapPhan: 0 })}/Giờ`);
    gan('up-stat-cap', dinhDangKhoiLuong(ts.sucChua, { soThapPhan: 0 }));
    gan('up-drill-title', `Máy Gia Công (Lv.${ts.loMayDao})`);
    gan('up-drill-desc', `Hiện tại: ${tocDoTaiChinh(ts.tocDoGio)} → Cấp tiếp: ${tocDoTaiChinh(ts.tocDoGio + ts.buocTocDo)} (+${tocDoTaiChinh(ts.buocTocDo)})`);
    gan('up-drill-btn', `${Number(ts.giaMayDao).toLocaleString('vi-VN')} Điểm Thợ`);
    gan('up-cap-title', `Kho Thành Phẩm (${dinhDangKhoiLuong(ts.sucChua, { soThapPhan: 0 })})`);
    gan('up-cap-desc', `Cấp tiếp: ${dinhDangKhoiLuong(ts.mucTieuKho, { soThapPhan: 0 })}`);
    gan('up-cap-btn', dinhDangKhoiLuong(ts.giaKho, { soThapPhan: 0 }));
  } catch { /* Bỏ qua lỗi tải thông số */ }
};

export function khoiDong() {
  document.getElementById('up-drill-btn')?.addEventListener('click', async () => {
    try {
      await api.post('/game/nang-cap/may-dao');
      hienThiToast('Nâng Máy Gia Công thành công!');
      await taiLaiHoSo();
      hienThongSo();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  document.getElementById('up-cap-btn')?.addEventListener('click', async () => {
    try {
      await api.post('/game/nang-cap/kho');
      hienThiToast('Nâng Kho Thành Phẩm thành công!');
      await taiLaiHoSo();
      hienThongSo();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  dangKySauMo((screenId) => {
    if (screenId === 'screen-upgrade') hienThongSo();
  });

  hienThongSo();
}
