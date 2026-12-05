// Điều hướng chung, toast thông báo và render thanh tài nguyên phía trên
import api from './goi-api.js';

export const dinDangSo = (giaTri) => Number(giaTri || 0).toLocaleString('en-US');

// Đơn vị thành phẩm hiển thị thống nhất là Gói; số dư lưu trữ được giữ nguyên.
export const dinhDangKhoiLuong = (giaTri, tuyChon = {}) => {
  const so = Number(giaTri || 0);
  const cs = tuyChon.soThapPhan ?? 3;
  const daLamTron = Math.round(so * 10 ** cs) / 10 ** cs;
  return `${daLamTron.toLocaleString('en-US', { maximumFractionDigits: cs })} Gói`;
};

let thoiGianToast;

export function hienThiToast(msg, loai = 'success') {
  const toast = document.getElementById('toast');
  const icon = document.getElementById('toast-icon');
  const text = document.getElementById('toast-msg');
  if (!toast) return;
  text.textContent = msg;
  icon.className = loai === 'success'
    ? 'fa-solid fa-circle-check success'
    : 'fa-solid fa-circle-xmark error';
  toast.classList.add('show');
  clearTimeout(thoiGianToast);
  thoiGianToast = setTimeout(() => toast.classList.remove('show'), 2000);
}

const danhSachHookSauMo = [];
export function dangKySauMo(fn) {
  danhSachHookSauMo.push(fn);
}
const goiSauMo = (screenId) => {
  danhSachHookSauMo.forEach((fn) => {
    try { fn(screenId); } catch { /* Bỏ qua lỗi từng hook riêng lẻ */ }
  });
};

export function chuyenTab(screenId, chiSoNav) {
  document.body.classList.remove('spin12-inapp-fullscreen');
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(screenId)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach((n, idx) => n.classList.toggle('active', idx === chiSoNav));
  goiSauMo(screenId);
}

export function moManHinhCon(screenId) {
  if (screenId === 'screen-spin12') document.body.classList.add('spin12-inapp-fullscreen');
  else document.body.classList.remove('spin12-inapp-fullscreen');
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(screenId)?.classList.add('active');
  goiSauMo(screenId);
}

export function renderTongQuan(hoSo) {
  if (!hoSo) return;
  const gan = (id, giaTri) => {
    const el = document.getElementById(id);
    if (el) el.textContent = giaTri;
  };
  gan('ui-username', hoSo.ten_hien_thi || 'Người chơi');
  gan('ui-user-id', `ID: ${hoSo.telegram_id ?? ''}`);
  gan('ui-level', `CẤP ${hoSo.cap}`);
  gan('ui-oil', dinDangSo(Math.floor(hoSo.dau)));
  gan('ui-green', dinDangSo(hoSo.tien_xanh));
  gan('ui-vnd', dinDangSo(hoSo.vnd_noi_bo));
  gan('ui-exp-text', `${hoSo.exp}/${hoSo.max_exp}`);
  const expBar = document.getElementById('ui-exp-bar');
  if (expBar) expBar.style.width = `${Math.min(100, (hoSo.exp / hoSo.max_exp) * 100)}%`;
}

export async function taiLaiHoSo() {
  const data = await api.get('/nguoi-choi/ho-so');
  window.CFSGC_HO_SO = data.hoSo;
  renderTongQuan(data.hoSo);
  return data;
}

// Gắn sự kiện điều hướng dựa trên data-mo / data-dong / .nav-item
export function khoiDongDieuHuong() {
  document.querySelectorAll('.nav-item').forEach((el, idx) => {
    el.addEventListener('click', () => chuyenTab(el.dataset.screen, idx));
  });
  document.querySelectorAll('[data-mo]').forEach((el) => {
    el.addEventListener('click', () => moManHinhCon(el.dataset.mo));
  });
  document.querySelectorAll('[data-spin12-tab]').forEach((el) => {
    el.addEventListener('click', () => moManHinhCon('screen-spin12'));
  });
  document.querySelectorAll('[data-dong]').forEach((el) => {
    el.addEventListener('click', () => chuyenTab(el.dataset.dong, Number(el.dataset.nav || 0)));
  });

  // Tab phụ Chiến dịch
  document.querySelectorAll('[data-camp-tab]').forEach((nut) => {
    nut.addEventListener('click', () => {
      document.querySelectorAll('[data-camp-tab]').forEach((x) => x.classList.toggle('active', x === nut));
      const giaTri = nut.dataset.campTab;
      const v1 = document.getElementById('camp-view-1');
      const v2 = document.getElementById('camp-view-2');
      if (v1) v1.style.display = giaTri === '1' ? 'block' : 'none';
      if (v2) v2.style.display = giaTri === '2' ? 'block' : 'none';
    });
  });

  // Nút chỉ hiển thị thông báo (chức năng Quản lý chiến dịch để dành cho giai đoạn sau)
  document.querySelectorAll('[data-toast]').forEach((nut) => {
    nut.addEventListener('click', () => hienThiToast(nut.dataset.toast, 'success'));
  });
}
