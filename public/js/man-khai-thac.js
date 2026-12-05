// Màn hình Gia công: đồng hồ server, nút Bắt đầu sản xuất / Xuất kho
import api from './goi-api.js';
import { hienThiToast, taiLaiHoSo, dinhDangKhoiLuong } from './giao-dien.js';

const capNhatGiaoDien = (tt) => {
  const buffer = document.getElementById('ui-mined-amount');
  if (buffer) buffer.textContent = Number(tt.buffer || 0).toFixed(3);
  const rate = document.getElementById('ui-rate');
  if (rate) rate.textContent = `${dinhDangKhoiLuong(tt.tocDoGio, { soThapPhan: 0 })}/Giờ`;

  const timer = document.getElementById('ui-timer');
  if (timer) {
    const h = String(Math.floor(tt.conLaiChuKy / 3600)).padStart(2, '0');
    const m = String(Math.floor((tt.conLaiChuKy % 3600) / 60)).padStart(2, '0');
    const s = String(tt.conLaiChuKy % 60).padStart(2, '0');
    if (tt.dayKho && tt.dangKhaiThac) timer.textContent = 'Kho đầy! Bấm Xuất Kho';
    else if (tt.dangKhaiThac) timer.textContent = `Chu kỳ 3h còn: ${h}:${m}:${s}`;
    else timer.textContent = 'Chu kỳ: 03:00:00';
  }

  const btn = document.getElementById('btn-toggle-mine');
  const txt = document.getElementById('btn-mine-text');
  const circle = document.getElementById('mining-circle');
  if (!btn || !txt) return;

  if (tt.dangKhaiThac) {
    btn.className = 'big-action-btn btn-start';
    txt.innerHTML = 'DỪNG &<br/>XUẤT KHO';
    circle?.classList.add('active-glow');
  } else if (tt.hoanThanh) {
    btn.className = 'big-action-btn btn-harvest';
    txt.innerHTML = 'XUẤT KHO<br/>CHU KỲ 3H';
    circle?.classList.remove('active-glow');
  } else {
    btn.className = 'big-action-btn btn-start';
    txt.innerHTML = 'BẮT ĐẦU<br/>SẢN XUẤT';
    circle?.classList.remove('active-glow');
  }
};

const layTrangThai = async () => {
  try {
    const tt = await api.get('/game/khai-thac/trang-thai');
    capNhatGiaoDien(tt);
  } catch { /* Giữ giao diện cũ khi mạng gián đoạn */ }
};

const batDau = async () => {
  try {
    const tt = await api.post('/game/khai-thac/bat-dau');
    capNhatGiaoDien(tt);
    hienThiToast('Bắt đầu chu kỳ gia công 3 giờ!');
  } catch (loi) {
    hienThiToast(loi.message, 'error');
  }
};

const thuHoach = async () => {
  try {
    const kq = await api.post('/game/khai-thac/thu-hoach');
    hienThiToast(`Đã xuất kho +${dinhDangKhoiLuong(kq.thuHoach)}!`);
    await taiLaiHoSo();
    capNhatGiaoDien(kq.trangThai);
  } catch (loi) {
    hienThiToast(loi.message, 'error');
  }
};

export function khoiDong() {
  document.getElementById('btn-toggle-mine')?.addEventListener('click', async () => {
    try {
      const tt = await api.get('/game/khai-thac/trang-thai');
      if (tt.dangKhaiThac) return thuHoach();
      return batDau();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });
  layTrangThai();
  setInterval(layTrangThai, 5000);
}
