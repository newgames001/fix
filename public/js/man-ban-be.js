// Màn hình Bạn bè: thống kê giới thiệu và sao chép link mời
import api from './goi-api.js';
import { hienThiToast, dangKySauMo, dinhDangKhoiLuong } from './giao-dien.js';

const gan = (id, giaTri) => {
  const el = document.getElementById(id);
  if (el) el.textContent = giaTri;
};

const hienThi = async () => {
  try {
    const tk = await api.get('/game/ban-be/thong-ke');
    gan('ui-invited', tk.soMoi);
    gan('ui-ref-oil', '+' + dinhDangKhoiLuong(tk.dauThuong, { soThapPhan: 0 }));
    gan('ui-ref-exp', '+' + Number(tk.expThuong).toLocaleString('en-US'));
    window.CFSGC_LINK_MOI = tk.linkMoi;
  } catch { /* Giữ số liệu cũ nếu tải lỗi */ }
};

export function khoiDong() {
  document.getElementById('btn-copy-invite')?.addEventListener('click', async () => {
    const link = window.CFSGC_LINK_MOI || 'https://t.me/CafeSuaGC_bot?start=default';
    try {
      await navigator.clipboard.writeText(link);
      hienThiToast('Đã sao chép link mời bạn bè!');
    } catch {
      hienThiToast('Trình duyệt chặn sao chép, hãy tự copy liên kết.', 'error');
    }
  });

  dangKySauMo((screenId) => {
    if (screenId === 'screen-friends') hienThi();
  });

  hienThi();
}
