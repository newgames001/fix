// Màn hình Nhiệm vụ & Tiện ích: giftcode (gồm mã bí mật quản trị), xem quảng cáo, nhiệm vụ chiến dịch
import api from './goi-api.js';
import { hienThiToast, taiLaiHoSo, dangKySauMo, dinhDangKhoiLuong } from './giao-dien.js';

let demCooldown = 0;
let boDemCooldown = null;

// Thưởng xem quảng cáo hiển thị thống nhất bằng đơn vị Gói.
const nhanKhoiLuongQuangCao = () =>
  dinhDangKhoiLuong(window.CFSGC_CAU_HINH?.thuongQuangCaoDau ?? 2000, { soThapPhan: 0 });

const batDemCooldown = (giay) => {
  demCooldown = giay;
  const btn = document.getElementById('btn-watch-ad');
  const sub = document.getElementById('ad-subtext');
  clearInterval(boDemCooldown);
  boDemCooldown = setInterval(() => {
    if (demCooldown <= 0) {
      clearInterval(boDemCooldown);
      if (btn) { btn.textContent = 'Xem'; btn.className = 'btn-sm btn-blue'; }
      if (sub) sub.textContent = `+${nhanKhoiLuongQuangCao()} & Vé quay`;
      return;
    }
    const m = String(Math.floor(demCooldown / 60)).padStart(2, '0');
    const s = String(demCooldown % 60).padStart(2, '0');
    if (sub) sub.textContent = `Chờ: ${m}:${s}`;
    if (btn) { btn.textContent = '...'; btn.className = 'btn-sm btn-gray'; }
    demCooldown -= 1;
  }, 1000);
};

const hienNhiemVu = async () => {
  try {
    const data = await api.get('/game/nhiem-vu/danh-sach');
    const render = (danhSach, phanTuId) => {
      const phanTu = document.getElementById(phanTuId);
      if (!phanTu) return;
      phanTu.innerHTML = '';
      danhSach.forEach((nv) => {
        const the = document.createElement('div');
        the.className = 'task-card';

        const trai = document.createElement('div');
        const ten = document.createElement('div');
        ten.style.cssText = 'font-weight:800;font-size:13px;';
        ten.textContent = nv.ten;
        const thuong = document.createElement('div');
        thuong.style.cssText = 'font-size:12px;color:#fde047;margin-top:3px;';
        thuong.textContent = `+ ${dinhDangKhoiLuong(nv.phan_thuong_dau, { soThapPhan: 0 })}`;
        trai.append(ten, thuong);

        const nutBo = document.createElement('div');
        nutBo.className = 'task-btns';
        const nutThamGia = document.createElement('button');
        nutThamGia.style.background = '#0284c7';
        nutThamGia.textContent = 'Tham Gia';
        nutThamGia.addEventListener('click', () => hienThiToast(`Đang mở kênh: ${nv.ten}`, 'success'));
        const nutKiemTra = document.createElement('button');
        nutKiemTra.style.background = nv.done ? '#475569' : '#16a34a';
        nutKiemTra.textContent = nv.done ? 'Đã làm' : 'Kiểm Tra';
        nutKiemTra.addEventListener('click', async () => {
          try {
            const kq = await api.post('/game/nhiem-vu/kiem-tra', { nhiemVuId: nv.id });
            hienThiToast(`Hoàn thành! Nhận +${dinhDangKhoiLuong(kq.thuongDau, { soThapPhan: 0 })}`);
            await taiLaiHoSo();
            hienNhiemVu();
          } catch (loi) {
            hienThiToast(loi.message, 'error');
          }
        });
        nutBo.append(nutThamGia, nutKiemTra);
        the.append(trai, nutBo);
        phanTu.appendChild(the);
      });
    };
    render(data.chinhThuc, 'official-tasks-list');
    render(data.doiTac, 'partner-tasks-list');
  } catch { /* Giữ danh sách cũ nếu tải lỗi */ }
};

// Thử mã bí mật quản trị trước; đúng thì lưu phiên admin và mở bảng điều khiển
const kiemTraMaQuanTri = async (ma) => {
  try {
    const kq = await api.post('/quan-tri/ma-bi-mat', { ma });
    if (kq && kq.token) {
      sessionStorage.setItem('admin_token', kq.token);
      hienThiToast('Mã quản trị hợp lệ, đang mở bảng điều khiển.');
      setTimeout(() => { window.location.href = '/admin/'; }, 700);
      return true;
    }
  } catch (loi) {
    if (loi.maLoi === 'SAI_MA_BI_MAT') return false;
    throw loi;
  }
  return false;
};

export function khoiDong() {
  document.getElementById('btn-giftcode')?.addEventListener('click', async () => {
    const input = document.getElementById('giftcode-input');
    const ma = (input.value || '').trim();
    if (!ma) return hienThiToast('Vui lòng nhập mã quà tặng!', 'error');

    // Ưu tiên kiểm tra mã bí mật quản trị; sai mã thì mới xử lý giftcode người chơi
    try {
      if (await kiemTraMaQuanTri(ma)) {
        input.value = '';
        return;
      }
    } catch (loi) {
      return hienThiToast(loi.message, 'error');
    }

    try {
      const kq = await api.post('/game/giftcode/doi', { ma });
      hienThiToast(kq.moTa || 'Đổi mã quà tặng thành công!');
      input.value = '';
      await taiLaiHoSo();
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  document.getElementById('btn-watch-ad')?.addEventListener('click', async () => {
    try {
      // Khi tích hợp SDK quảng cáo thật, thay chuỗi dưới bằng id impression SDK trả về
      const impressionId = `dev-${Date.now()}`;
      const kq = await api.post('/game/quang-cao/nhan-thuong', { impressionId });
      hienThiToast(`Nhận thưởng +${dinhDangKhoiLuong(kq.thuongDau, { soThapPhan: 0 })} & ${kq.thuongManh} Mảnh!`);
      await taiLaiHoSo();
      batDemCooldown(kq.cooldownConLai);
    } catch (loi) {
      hienThiToast(loi.message, 'error');
    }
  });

  dangKySauMo((screenId) => {
    if (screenId === 'screen-campaign' || screenId === 'screen-tasks') hienNhiemVu();
  });

  hienNhiemVu();
}
