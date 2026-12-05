// Điểm khởi tạo frontend Mini App: đăng nhập, nạp cấu hình, kích hoạt các module giao diện
import api from './goi-api.js';
import { hienThiToast, renderTongQuan, khoiDongDieuHuong } from './giao-dien.js';

const khoiDong = async () => {
  const tg = window.Telegram?.WebApp;
  tg?.ready?.();
  tg?.expand?.();

  // Cấu hình công khai (công tắc tính năng, gói quy đổi, mệnh giá rút)
  try {
    window.CFSGC_CAU_HINH = await api.get('/cau-hinh/cong-khai');
  } catch {
    window.CFSGC_CAU_HINH = { spin12Bat: false, rutTienBat: true, goiQuyDoi: [], menhGiaRut: [] };
  }

  // Đăng nhập: ưu tiên initData từ Telegram; môi trường không có bot dùng tài khoản kiểm thử
  try {
    const initData = tg?.initData || '';
    const url = new URL(window.location.href);
    const maRef = url.searchParams.get('start') || url.searchParams.get('maRef') || '';
    let ketQua;
    if (initData) {
      ketQua = await api.post('/xac-thuc/dang-nhap', { initData, maRef });
    } else {
      ketQua = await api.post('/xac-thuc/dang-nhap-dev', { tenHienThi: 'Người chơi kiểm thử', maRef });
    }
    api.datToken(ketQua.token);
    window.CFSGC_HO_SO = ketQua.hoSo;
    renderTongQuan(ketQua.hoSo);
    hienThiToast('Đăng nhập thành công!');
  } catch (loi) {
    hienThiToast(loi.message, 'error');
  }

  khoiDongDieuHuong();

  // Nạp tuần tự các module giao diện
  const tenModules = [
    './man-khai-thac.js',
    './man-nang-cap.js',
    './man-nhiem-vu.js',
    './man-spin-12-con-giap.js',
    './man-ban-be.js',
    './man-xep-hang.js',
    './man-tai-chinh.js',
    './man-kho-do.js'
  ];
  for (const duongDan of tenModules) {
    try {
      const mod = await import(duongDan);
      mod.khoiDong?.();
    } catch (loi) {
      hienThiToast('Một phần giao diện chưa nạp được.', 'error');
    }
  }

  // Đồng bộ số dư lần cuối sau khi tất cả module sẵn sàng
  try {
    const data = await api.get('/nguoi-choi/ho-so');
    window.CFSGC_HO_SO = data.hoSo;
    renderTongQuan(data.hoSo);
  } catch { /* Giữ nguyên dữ liệu hiển thị nếu mạng gián đoạn */ }
};

window.addEventListener('DOMContentLoaded', khoiDong);
