// Màn hình Tài chính: quy đổi thành phẩm (g) → VND nội bộ, liên kết VCB, tạo đơn rút thủ công
import api from './goi-api.js';
import { hienThiToast, taiLaiHoSo, dangKySauMo, dinhDangKhoiLuong } from './giao-dien.js';

let chiSoGoiChon = -1;
let menhGiaChon = 0;

const NHIEM_TRANG_THAI = {
  cho_duyet: 'Chờ duyệt',
  da_tra: 'Đã trả',
  tu_choi: 'Từ chối'
};

const renderBank = (tt) => {
  const linkBox = document.getElementById('bank-link-box');
  const rutBox = document.getElementById('withdraw-amount-box');
  if (!linkBox || !rutBox) return;

  if (tt.daLienKet) {
    linkBox.style.display = 'none';
    rutBox.style.display = 'block';
    const gan = (id, giaTri) => { const el = document.getElementById(id); if (el) el.textContent = giaTri; };
    gan('linked-bank-name', tt.nganHang);
    gan('linked-bank-owner', tt.chuTaiKhoan);
    gan('linked-bank-number', tt.soTaiKhoanChe);
  } else {
    linkBox.style.display = 'block';
    rutBox.style.display = 'none';
  }
};

const renderHistory = (lichSu) => {
  const list = document.getElementById('withdraw-history-list');
  if (!list) return;
  list.innerHTML = '';
  if (!lichSu.length) {
    list.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:12px;padding:10px 0;">Chưa có lịch sử rút tiền nào</div>';
    return;
  }
  lichSu.forEach((d) => {
    const dong = document.createElement('div');
    dong.className = 'history-item';
    const trai = document.createElement('div');
    const soTien = document.createElement('div');
    soTien.className = 'history-amount';
    soTien.textContent = `-${Number(d.soTien).toLocaleString('en-US')}₫`;
    const meta = document.createElement('div');
    meta.className = 'history-meta';
    meta.textContent = `${d.nganHang} • ${d.soTaiKhoanChe} • ${new Date(d.thoiDiemTao * 1000).toLocaleString('vi-VN')}`;
    trai.append(soTien, meta);
    const trangThai = document.createElement('span');
    trangThai.className = 'history-status';
    trangThai.textContent = NHIEM_TRANG_THAI[d.trangThai] || d.trangThai;
    dong.append(trai, trangThai);
    list.appendChild(dong);
  });
};

const tongQuan = async () => {
  try {
    const data = await api.get('/tai-chinh/tong-quan');
    window.CFSGC_TAI_CHINH = data;
    renderBank(data.thongTinBank);
    renderHistory(data.lichSu);
    // Tên gói quy đổi hiển thị thống nhất bằng đơn vị Gói.
    const rateNote = document.querySelector('.rate-note');
    if (rateNote && Number(data.tyGia) > 0) {
      rateNote.textContent = `Tỷ giá: ${Number(data.tyGia).toLocaleString('en-US')} Gói = 1₫ (Miễn phí giao dịch)`;
    }
    data.goiQuyDoi?.forEach((goi, i) => {
      const the = document.querySelector(`[data-idx="${i}"]`);
      if (!the) return;
      const tieuDe = the.querySelector('.pack-title');
      const giaTri = the.querySelector('.pack-vnd');
      if (tieuDe) tieuDe.textContent = `${Number(goi.oil).toLocaleString('en-US')} Gói`;
      if (giaTri) giaTri.textContent = `= ${Number(goi.vnd).toLocaleString('en-US')}₫`;
    });
  } catch { /* Giữ giao diện cũ nếu tải lỗi */ }
};

export function khoiDong() {
  // Chọn gói quy đổi
  document.querySelectorAll('[data-idx]').forEach((the) => {
    the.addEventListener('click', () => {
      chiSoGoiChon = Number(the.dataset.idx);
      document.querySelectorAll('[data-idx]').forEach((x) => x.classList.remove('selected'));
      the.classList.add('selected');
      const data = window.CFSGC_TAI_CHINH;
      const goi = data?.goiQuyDoi?.[chiSoGoiChon];
      const preview = document.getElementById('ui-exchange-preview');
      if (preview && goi) preview.textContent = `${Number(goi.vnd).toLocaleString('en-US')} VND`;
    });
  });

  document.getElementById('btn-exchange')?.addEventListener('click', async () => {
    if (chiSoGoiChon < 0) return hienThiToast('Vui lòng chọn gói quy đổi!', 'error');
    try {
      await api.post('/tai-chinh/quy-doi', { chiSoGoi: chiSoGoiChon });
      hienThiToast('Quy đổi thành công!');
      await taiLaiHoSo();
      tongQuan();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  // Liên kết ngân hàng một lần
  document.getElementById('btn-link-bank')?.addEventListener('click', async () => {
    try {
      await api.post('/tai-chinh/ngan-hang/lien-ket', {
        chuTaiKhoan: document.getElementById('bank-owner').value,
        soTaiKhoan: document.getElementById('bank-number').value
      });
      hienThiToast('Đã liên kết VCB thành công! Hãy chọn mệnh giá rút.');
      tongQuan();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  // Chọn mệnh giá rút
  document.querySelectorAll('[data-rut]').forEach((the) => {
    the.addEventListener('click', () => {
      menhGiaChon = Number(the.dataset.rut);
      document.querySelectorAll('[data-rut]').forEach((x) => x.classList.remove('selected'));
      the.classList.add('selected');
    });
  });

  document.getElementById('btn-submit-withdraw')?.addEventListener('click', async () => {
    if (!menhGiaChon) return hienThiToast('Vui lòng chọn mệnh giá muốn rút!', 'error');
    try {
      await api.post('/tai-chinh/rut/tao-don', { soTien: menhGiaChon });
      hienThiToast('Đã gửi lệnh rút, chờ quản trị duyệt.');
      menhGiaChon = 0;
      document.querySelectorAll('[data-rut]').forEach((x) => x.classList.remove('selected'));
      await taiLaiHoSo();
      tongQuan();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  // Chuyển tab Quy đổi / Rút tiền
  document.querySelectorAll('[data-fin-tab]').forEach((nut) => {
    nut.addEventListener('click', () => {
      const view = nut.dataset.finTab;
      document.querySelectorAll('[data-fin-tab]').forEach((x) => x.classList.toggle('active', x === nut));
      document.getElementById('fin-view-1').style.display = view === '1' ? 'block' : 'none';
      document.getElementById('fin-view-2').style.display = view === '2' ? 'block' : 'none';
      if (view === '2') tongQuan();
    });
  });

  dangKySauMo((screenId) => {
    if (screenId === 'screen-finance') tongQuan();
  });

  tongQuan();
}
