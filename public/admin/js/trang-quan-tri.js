// Điều khiển bảng quản trị: đăng nhập, duyệt đơn rút, quản giftcode/nhiệm vụ/cấu hình, nhật ký
import api from './admin-api.js';
import { dinhDangKhoiLuong } from './dinh-dang.js';

const $ = (id) => document.getElementById(id);
const dinDangTien = (n) => Number(n || 0).toLocaleString('en-US');
const dinDangThoiGian = (ts) => (ts ? new Date(ts * 1000).toLocaleString('vi-VN') : '—');

let thoiGianThongBao;
const thongBao = (msg, loi = false) => {
  const el = $('thong-bao');
  el.textContent = msg;
  el.className = 'thong-bao hien' + (loi ? ' loi' : '');
  clearTimeout(thoiGianThongBao);
  thoiGianThongBao = setTimeout(() => el.classList.remove('hien'), 2800);
};

// Render bảng dữ liệu theo cột; ô đặc biệt hỗ trợ nút và nhãn trạng thái
const renderBang = (phanTuId, cotTieuDe, hangMang) => {
  const phanTu = $(phanTuId);
  phanTu.innerHTML = '';
  if (!hangMang.length) {
    phanTu.innerHTML = '<div class="cho-trong">Không có dữ liệu hiển thị.</div>';
    return;
  }
  const bang = document.createElement('table');
  const dongDau = document.createElement('thead');
  const trDau = document.createElement('tr');
  cotTieuDe.forEach((tieuDe) => {
    const th = document.createElement('th');
    th.textContent = tieuDe;
    trDau.appendChild(th);
  });
  dongDau.appendChild(trDau);
  bang.appendChild(dongDau);

  const than = document.createElement('tbody');
  hangMang.forEach((hang) => {
    const tr = document.createElement('tr');
    hang.forEach((o) => {
      const td = document.createElement('td');
      if (o && typeof o === 'object' && o.nut) {
        const b = document.createElement('button');
        b.className = 'nut-nho ' + (o.nutClass || '');
        b.textContent = o.nut;
        b.addEventListener('click', o.onClick);
        td.appendChild(b);
      } else if (o && typeof o === 'object' && o.nhan) {
        const s = document.createElement('span');
        s.className = 'nhan-trang-thai ' + (o.nhanClass || '');
        s.textContent = o.nhan;
        td.appendChild(s);
      } else {
        td.textContent = o ?? '—';
      }
      tr.appendChild(td);
    });
    than.appendChild(tr);
  });
  bang.appendChild(than);
  phanTu.appendChild(bang);
};

// ===== Đơn rút =====
const xuLyDon = async (maDon, ketQua) => {
  const ghiChu = window.prompt('Ghi chú đối soát (tùy chọn):', '') || '';
  try {
    await api.post('/quan-tri/don-rut/xu-ly', { maDon, ketQua, ghiChu });
    thongBao(ketQua === 'da_tra' ? 'Đã ghi nhận đơn là ĐÃ TRẢ sau khi chuyển khoản thủ công.' : 'Đã từ chối, hoàn giữ chỗ cho người chơi.');
    napDonRut();
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

const napDonRut = async () => {
  try {
    const data = await api.get('/quan-tri/don-rut');
    const hang = data.danhSach.map((d) => [
      d.maDon,
      dinDangThoiGian(d.thoiDiemTao),
      d.tenNguoiChoi,
      d.telegramId,
      d.chuTaiKhoan,
      d.soTaiKhoan,
      d.nganHang,
      dinDangTien(d.soTien) + '₫',
      { nut: 'Đã trả', nutClass: 'nut-da-tra', onClick: () => xuLyDon(d.maDon, 'da_tra') },
      { nut: 'Từ chối', nutClass: 'nut-tu-choi', onClick: () => xuLyDon(d.maDon, 'tu_choi') }
    ]);
    renderBang('bang-don-rut', ['Mã đơn', 'Thời gian', 'Người chơi', 'Telegram ID', 'Chủ TK', 'Số TK', 'Ngân hàng', 'Số tiền', 'Xác nhận trả', 'Từ chối'], hang);
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

// ===== Người chơi =====
const napNguoiChoi = async () => {
  try {
    const data = await api.get('/quan-tri/nguoi-choi');
    const hang = data.danhSach.map((nc) => [
      nc.telegram_id,
      nc.ten_hien_thi,
      dinhDangKhoiLuong(nc.dau),
      dinDangTien(nc.tien_xanh),
      dinDangTien(nc.vnd_noi_bo) + '₫',
      'Lv.' + nc.cap,
      dinhDangKhoiLuong(nc.toc_do_gio, { soThapPhan: 0 }) + '/h',
      dinhDangKhoiLuong(nc.suc_chua, { soThapPhan: 0 }),
      nc.ve,
      nc.manh,
      nc.nguoi_moi_gioi || '—'
    ]);
    renderBang('bang-nguoi-choi', ['Telegram ID', 'Tên hiển thị', 'Thành phẩm', 'Điểm thợ', 'VND nội bộ', 'Cấp', 'Tốc độ', 'Sức chứa', 'Vé', 'Mảnh', 'Người giới thiệu'], hang);
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

// ===== Giftcode =====
const napGiftcode = async () => {
  try {
    const data = await api.get('/quan-tri/giftcode');
    const hang = data.danhSach.map((c) => [
      c.ma,
      c.mo_ta || '—',
      dinhDangKhoiLuong(c.dau),
      dinDangTien(c.tien_xanh),
      dinDangTien(c.vnd),
      c.ve,
      c.manh,
      `${c.da_dung}/${c.tong_luot}`,
      c.han_den ? dinDangThoiGian(c.han_den) : 'Không giới hạn',
      c.kich_hoat ? { nhan: 'Đang bật', nhanClass: 'nhan-tra' } : { nhan: 'Đã tắt', nhanClass: 'nhan-tu-choi' }
    ]);
    renderBang('bang-giftcode', ['Mã', 'Mô tả', 'Thành phẩm', 'Điểm thợ', 'VND', 'Vé', 'Mảnh', 'Lượt dùng', 'Hạn đến', 'Trạng thái'], hang);
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

$('form-giftcode')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api.post('/quan-tri/giftcode/tao', {
      ma: $('gc-ma').value.trim() || undefined,
      moTa: $('gc-mo-ta').value.trim(),
      dau: Number($('gc-dau').value) || 0,
      tienXanh: Number($('gc-tien-xanh').value) || 0,
      vnd: Number($('gc-vnd').value) || 0,
      ve: Number($('gc-ve').value) || 0,
      manh: Number($('gc-manh').value) || 0,
      tongLuot: Number($('gc-tong-luot').value) || 1
    });
    thongBao('Tạo giftcode thành công.');
    e.target.reset();
    napGiftcode();
  } catch (loi) {
    thongBao(loi.message, true);
  }
});

// ===== Nhiệm vụ =====
const capNhiemVu = async (id, kichHoat) => {
  try {
    await api.post('/quan-tri/nhiem-vu/cap', { id, kichHoat });
    thongBao(kichHoat ? 'Đã bật nhiệm vụ.' : 'Đã tắt nhiệm vụ.');
    napNhiemVu();
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

const napNhiemVu = async () => {
  try {
    const data = await api.get('/quan-tri/nhiem-vu');
    const hang = data.danhSach.map((nv) => [
      nv.id,
      nv.ten,
      nv.nhom,
      dinhDangKhoiLuong(nv.phan_thuong_dau, { soThapPhan: 0 }),
      nv.thu_tu,
      {
        nut: nv.kich_hoat ? 'Tắt' : 'Bật',
        nutClass: nv.kich_hoat ? 'nut-tat' : 'nut-bat',
        onClick: () => capNhiemVu(nv.id, !nv.kich_hoat)
      }
    ]);
    renderBang('bang-nhiem-vu', ['ID', 'Tên nhiệm vụ', 'Nhóm', 'Thưởng', 'Thứ tự', 'Kích hoạt'], hang);
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

// ===== Cấu hình =====
const napCauHinh = async () => {
  try {
    const data = await api.get('/quan-tri/cau-hinh');
    const hang = data.cauHinh.map((c) => [
      c.khoa,
      c.gia_tri,
      c.mo_ta || '—',
      { nut: 'Sửa', nutClass: 'nut-bat', onClick: () => {
        $('ch-khoa').value = c.khoa;
        $('ch-gia-tri').value = c.gia_tri;
        $('ch-khoa').focus();
        $('ch-gia-tri').scrollIntoView({ behavior: 'smooth', block: 'center' });
      } }
    ]);
    renderBang('bang-cau-hinh', ['Khóa', 'Giá trị', 'Mô tả', 'Thao tác'], hang);
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

$('form-cau-hinh')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const khoa = $('ch-khoa').value.trim();
    const giaTri = $('ch-gia-tri').value.trim();
    if (!khoa || !giaTri) return thongBao('Vui lòng nhập cả Khóa và Giá trị.', true);
    await api.post('/quan-tri/cau-hinh', { khoa, giaTri });
    thongBao('Đã lưu cấu hình. Tác dụng sẽ áp dụng nếu khóa được hệ thống hỗ trợ.');
    e.target.reset();
    napCauHinh();
  } catch (loi) {
    thongBao(loi.message, true);
  }
});

// ===== Quỹ thanh toán Spin12 =====
let spin12DangMo = true;
const napQuySpin12 = async () => {
  try {
    const data = await api.get('/quan-tri/spin12/quy');
    const q = data.quy || {};
    const soDu = Number(q.so_du || 0);
    $('sp12-quy-so-du').textContent = dinDangTien(soDu) + ' Gói';
    $('sp12-quy-so-du').style.color = soDu < 0 ? '#f87171' : '#4ade80';
    $('sp12-quy-tong-thu').textContent = dinDangTien(q.tong_thu_cuoc) + ' Gói';
    $('sp12-quy-tong-bom').textContent = dinDangTien(q.tong_bom) + ' Gói';
    $('sp12-quy-tong-tra').textContent = dinDangTien(q.tong_tra_thuong) + ' Gói';
    $('sp12-quy-tong-hoan').textContent = dinDangTien(q.tong_hoan_cuoc) + ' Gói';
    spin12DangMo = Boolean(data.dangMo);
    $('sp12-quy-canh-bao').textContent = soDu < 0 ? 'QUỸ ĐANG ÂM — VẪN CHI TRẢ' : 'QUỸ ĐANG HOẠT ĐỘNG';
    $('sp12-quy-canh-bao').style.color = soDu < 0 ? '#f87171' : '#4ade80';
    $('sp12-quy-trang-thai').textContent = spin12DangMo ? 'Đang mở, người chơi được đặt cược.' : 'Đã đóng, không nhận cược mới.';
    $('btn-spin12-doi-trang-thai').textContent = spin12DangMo ? 'Đóng chức năng' : 'Mở lại chức năng';
    $('btn-spin12-doi-trang-thai').className = 'nut-nho ' + (spin12DangMo ? 'nut-tat' : 'nut-bat');
    const hang = (data.lichSu || []).map((d) => [
      dinDangThoiGian(d.thoi_diem),
      ({ bom_quy: 'Admin bơm quỹ', thu_cuoc: 'Thu cược người chơi', tra_thuong: 'Chi trả thưởng', hoan_cuoc: 'Hoàn cược' })[d.loai] || d.loai,
      ((d.loai === 'bom_quy' || d.loai === 'thu_cuoc') ? '+' : '-') + dinDangTien(d.so_tien) + ' Gói',
      dinDangTien(d.so_du_truoc) + ' Gói',
      dinDangTien(d.so_du_sau) + ' Gói',
      d.ghi_chu || '—',
      d.nguoi_thuc_hien || '—'
    ]);
    renderBang('bang-spin12-quy', ['Thời gian', 'Loại', 'Thu (+) / Chi (-)', 'Quỹ trước', 'Quỹ sau', 'Ghi chú', 'Thực hiện'], hang);
  } catch (loi) { thongBao(loi.message, true); }
};

$('form-spin12-bom-quy')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const soTien = Number($('sp12-quy-so-tien').value);
  if (!Number.isSafeInteger(soTien) || soTien <= 0) return thongBao('Số tiền bơm phải là số nguyên dương.', true);
  if (!window.confirm(`Xác nhận bơm ${dinDangTien(soTien)} g vào quỹ Spin12?`)) return;
  try {
    await api.post('/quan-tri/spin12/quy/bom', { soTien, ghiChu: $('sp12-quy-ghi-chu').value.trim() });
    thongBao('Đã bơm quỹ Spin12.');
    e.target.reset();
    napQuySpin12();
  } catch (loi) { thongBao(loi.message, true); }
});

$('btn-spin12-doi-trang-thai')?.addEventListener('click', async () => {
  const bat = !spin12DangMo;
  const hanhDong = bat ? 'MỞ LẠI' : 'ĐÓNG';
  if (!window.confirm(`Bạn chắc chắn muốn ${hanhDong} Spin 12 Con giáp? ${bat ? 'Người chơi sẽ được đặt cược.' : 'Không nhận cược mới; các phiên đã cược vẫn được tất toán và trả thưởng.'}`)) return;
  try {
    await api.post('/quan-tri/spin12/trang-thai', { bat });
    thongBao(bat ? 'Đã mở Spin12.' : 'Đã đóng Spin12. Các khoản thắng hợp lệ vẫn được trả.');
    napQuySpin12();
  } catch (loi) { thongBao(loi.message, true); }
});

// ===== Nhật ký =====
const napNhatKy = async () => {
  try {
    const data = await api.get('/quan-tri/nhat-ky');
    const hang = data.nhatKy.map((n) => [
      dinDangThoiGian(n.thoi_diem),
      n.hanh_dong,
      n.doi_tuong || '—',
      n.chi_tieu || '—',
      n.nguoi_thuc_hien || '—'
    ]);
    renderBang('bang-nhat-ky', ['Thời gian', 'Hành động', 'Đối tượng', 'Chi tiết', 'Người thực hiện'], hang);
  } catch (loi) {
    thongBao(loi.message, true);
  }
};

// ===== Điều hướng tab =====
const BO_NHO_TAB = {
  'don-rut': napDonRut,
  'nguoi-choi': napNguoiChoi,
  'giftcode': napGiftcode,
  'nhiem-vu': napNhiemVu,
  'spin12': napQuySpin12,
  'cau-hinh': napCauHinh,
  'nhat-ky': napNhatKy
};

document.querySelectorAll('.nut-tab').forEach((nut) => {
  nut.addEventListener('click', () => {
    document.querySelectorAll('.nut-tab').forEach((x) => x.classList.toggle('active', x === nut));
    document.querySelectorAll('.pane').forEach((p) => {
      p.style.display = p.dataset.pane === nut.dataset.tab ? 'block' : 'none';
    });
    BO_NHO_TAB[nut.dataset.tab]?.();
  });
});

// ===== Phiên quản trị (mở bằng mã bí mật trong ô GiftCode) / đăng xuất =====
$('btn-dang-xuat')?.addEventListener('click', () => {
  api.datToken('');
  window.location.href = '/';
});

// Chỉ vào bảng điều khiển khi đã có token; ngược lại giữ khối hướng dẫn nhập mã
if (api.token) {
  $('man-hinh-cho-ma').style.display = 'none';
  $('bang-dieu-khien').style.display = 'block';
  napDonRut();
} else {
  $('man-hinh-cho-ma').style.display = 'flex';
  $('bang-dieu-khien').style.display = 'none';
}
