// Màn hình Xếp hạng: bảng Mời Bạn và bảng Xem Video
import api from './goi-api.js';
import { dangKySauMo } from './giao-dien.js';

let loaiHienTai = 'invite';

const hienBang = async () => {
  try {
    const data = await api.get('/game/xep-hang/' + loaiHienTai);
    const list = document.getElementById('leaderboard-list');
    if (!list) return;
    list.innerHTML = '';

    data.bang.forEach((item, idx) => {
      const hang = idx + 1;
      const hangClass = hang === 1 ? 'top1' : hang === 2 ? 'top2' : hang === 3 ? 'top3' : '';
      const huyHieu = hang <= 3
        ? '<i class="fa-solid fa-medal" style="color:#facc15"></i>'
        : `#${hang}`;
      const icon = loaiHienTai === 'invite'
        ? '<i class="fa-solid fa-users" style="color:#f472b6"></i>'
        : '<i class="fa-brands fa-youtube" style="color:#ef4444"></i>';

      const dong = document.createElement('div');
      dong.className = `rank-item ${hangClass}`;
      const trai = document.createElement('div');
      trai.className = 'rank-left';
      const huy = document.createElement('span');
      huy.style.minWidth = '28px';
      huy.innerHTML = huyHieu;
      const ten = document.createElement('span');
      ten.textContent = item.name;
      trai.append(huy, ten);

      const phai = document.createElement('div');
      phai.className = 'rank-score';
      const diem = document.createElement('span');
      diem.textContent = item.score;
      phai.append(diem, icon);

      dong.append(trai, phai);
      list.appendChild(dong);
    });
  } catch { /* Giữ bảng cũ nếu tải lỗi */ }
};

export function khoiDong() {
  document.querySelectorAll('[data-rank]').forEach((nut) => {
    nut.addEventListener('click', () => {
      loaiHienTai = nut.dataset.rank;
      document.querySelectorAll('[data-rank]').forEach((x) => x.classList.toggle('active', x === nut));
      hienBang();
    });
  });

  dangKySauMo((screenId) => {
    if (screenId === 'screen-ranking') hienBang();
  });
}
