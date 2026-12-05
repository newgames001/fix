// Popup Kho đồ: 20 ô, hiển thị Vé, Mảnh, Hộp Bí Ẩn theo hồ sơ server
import api from './goi-api.js';
import { dangKySauMo } from './giao-dien.js';

const BIEU_TUONG = {
  ve: { icon: 'fa-solid fa-ticket', color: '#facc15' },
  manh: { icon: 'fa-solid fa-puzzle-piece', color: '#fb923c' },
  hop: { icon: 'fa-solid fa-gift', color: '#f43f5e' }
};

const hienKho = async () => {
  try {
    const data = await api.get('/nguoi-choi/kho-do');
    const grid = document.getElementById('inv-grid');
    if (!grid) return;
    grid.innerHTML = '';

    for (let i = 0; i < 20; i += 1) {
      const item = data.items[i];
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      if (item) {
        const thuocTinh = BIEU_TUONG[item.loai] || { icon: 'fa-solid fa-box', color: '#94a3b8' };
        const icon = document.createElement('i');
        icon.className = thuocTinh.icon;
        icon.style.color = thuocTinh.color;
        const qty = document.createElement('span');
        qty.className = 'qty';
        qty.textContent = `x${item.soLuong}`;
        slot.append(icon, qty);
        slot.addEventListener('click', () => {
          document.querySelectorAll('.inv-slot').forEach((s) => s.classList.remove('active-slot'));
          slot.classList.add('active-slot');
          const ten = document.getElementById('inv-detail-name');
          const moTa = document.getElementById('inv-detail-desc');
          const khungIcon = document.getElementById('inv-detail-icon');
          if (ten) ten.textContent = item.ten;
          if (moTa) moTa.textContent = item.moTa;
          if (khungIcon) khungIcon.innerHTML = `<i class="${thuocTinh.icon}" style="color:${thuocTinh.color}"></i>`;
        });
      }
      grid.appendChild(slot);
    }
  } catch { /* Giữ lưới cũ nếu tải lỗi */ }
};

export function khoiDong() {
  dangKySauMo((screenId) => {
    if (screenId === 'screen-inventory') hienKho();
  });
}
