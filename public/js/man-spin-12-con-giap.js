// Màn Spin 12 Con giáp: mọi kết quả, thưởng, hạn mức do server quyết định; file này chỉ hiển thị và gửi yêu cầu.
// Đồng hồ phiên lấy từ server (nowMs trong mỗi phản hồi), không dùng giờ máy người chơi.
import api from './goi-api.js';
import { hienThiToast, dangKySauMo, renderTongQuan, dinhDangKhoiLuong, taiLaiHoSo } from './giao-dien.js';

const ID_MAN = 'screen-spin12';
const CHU_KY_HOI_MS = 2500;

let cauHinh = null;
let tt = null;               // trạng thái server mới nhất
let lechMs = 0;              // serverNow - Date.now()
let chipDangChon = 0;
let timerHoi = null;
let timerDem = null;
let dangHoi = false;
let phienDaQuay = 0;         // phiên đã chạy hiệu ứng quay
let phienDaBaoKetQua = null; // phiên đã hiện popup (null = chưa khởi tạo, tránh popup phiên cũ khi mở màn)
let dangQuay = false;
const timerCau = [];

const $ = (id) => document.getElementById(id);
const gam = (v) => dinhDangKhoiLuong(v, { soThapPhan: 0 });
const rutGonGoi = (giaTri) => {
  const n = Math.max(0, Math.floor(Number(giaTri) || 0));
  if (n < 1000) return String(n);
  if (n < 1000000) {
    const k = n / 1000;
    return `${Number.isInteger(k) ? k : Number(k.toFixed(3))}k`;
  }
  const m = Math.floor(n / 1000000);
  const k = Math.floor((n % 1000000) / 1000);
  const du = n % 1000;
  return `${m}M${k || du ? String(k).padStart(3, '0') : ''}${du ? `.${String(du).padStart(3, '0')}` : ''}`;
};
const bieuTuong = (id) => cauHinh.conGiap[id].bieuTuong;
const bayGioServer = () => Date.now() + lechMs;

const TEN_GIAI_DOAN = { CUOC: 'CHỜ CƯỢC', KHOA: 'KHÓA CƯỢC', QUAY: 'QUAY SPIN', KET_QUA: 'KẾT QUẢ' };

// ---------- Dựng giao diện tĩnh ----------
const dungLuoi = () => {
  const luoi = $('sp12-luoi');
  luoi.innerHTML = '';
  cauHinh.conGiap.forEach((g) => {
    const nut = document.createElement('button');
    nut.type = 'button';
    nut.className = 'sp12-cua';
    nut.id = `sp12-cua-${g.id}`;
    const heSo = g.id === cauHinh.conGiap.length - 1 ? cauHinh.heSoRong : cauHinh.heSoThuong;
    nut.innerHTML = `
      <div class="sp12-bieu-tuong">${g.bieuTuong}</div>
      <div class="sp12-ten">${g.ten}</div>
      <div class="sp12-cua-cuoc" id="sp12-cuoc-${g.id}"></div>
      <div class="sp12-he-so">x${heSo}</div>
      <div><span class="sp12-tong" id="sp12-tong-${g.id}">0</span></div>`;
    nut.addEventListener('click', () => datCuoc(g.id));
    luoi.appendChild(nut);
  });
};

const dungChip = () => {
  const hang = $('sp12-chip');
  hang.innerHTML = '';
  chipDangChon = cauHinh.mucCuoc[0];
  cauHinh.mucCuoc.forEach((m) => {
    const nut = document.createElement('button');
    nut.type = 'button';
    nut.className = 'sp12-chip' + (m === chipDangChon ? ' bat' : '');
    nut.textContent = rutGonGoi(m);
    nut.addEventListener('click', () => {
      chipDangChon = m;
      hang.querySelectorAll('.sp12-chip').forEach((c) => c.classList.toggle('bat', c === nut));
    });
    hang.appendChild(nut);
  });
};

// ---------- Hiển thị theo trạng thái ----------
const veTrangThai = () => {
  if (!tt) return;
  const duocCuoc = tt.giaiDoan === 'CUOC';
  $('sp12-phien').textContent = String(tt.soPhien ?? ((Number(tt.phien) - 1) % 1000)).padStart(3, '0');
  $('sp12-so-du').textContent = gam(tt.soDu);
  $('sp12-pha').textContent = TEN_GIAI_DOAN[tt.giaiDoan] || '';
  cauHinh.conGiap.forEach((g) => {
    const cua = $(`sp12-cua-${g.id}`);
    const cuocToi = tt.cuocCuaToi[g.id] || 0;
    cua.disabled = !duocCuoc;
    cua.classList.toggle('chon', cuocToi > 0);
    $(`sp12-cuoc-${g.id}`).textContent = cuocToi > 0 ? rutGonGoi(cuocToi) : '';
    $(`sp12-tong-${g.id}`).textContent = rutGonGoi(tt.tongCuoc[g.id] || 0);
  });
};

const veDemNguoc = () => {
  if (!tt) return;
  const con = Math.max(0, Math.ceil((tt.hetGiaiDoanMs - bayGioServer()) / 1000));
  $('sp12-gio').textContent = con;
  // Hết giờ giai đoạn thì hỏi server ngay để sang giai đoạn mới
  if (con === 0 && !dangHoi) hoiTrangThai();
};

const datCauTinh = (i, id) => {
  const bang = $(`sp12-bang-${i}`);
  bang.style.transition = 'none';
  bang.style.transform = 'translateY(0)';
  bang.innerHTML = `<span style="height:${$(`sp12-cau-${i}`).offsetHeight}px">${id == null ? '❔' : bieuTuong(id)}</span>`;
  $(`sp12-cau-${i}`).classList.toggle('dung', id != null);
};

// Cuộn lên như máy slot: 2 vòng đủ 12 con, vòng 3 chạy từ Tý tới con cần ra rồi dừng
const quayMotCau = (i, dich, thoiGianMs) => {
  const cau = $(`sp12-cau-${i}`);
  const bang = $(`sp12-bang-${i}`);
  const cao = cau.offsetHeight;
  cau.classList.remove('dung');

  const o = [];
  for (let v = 0; v < 2; v += 1) cauHinh.conGiap.forEach((g) => o.push(g.bieuTuong));
  for (let k = 0; k <= dich; k += 1) o.push(cauHinh.conGiap[k].bieuTuong);

  bang.style.transition = 'none';
  bang.style.transform = 'translateY(0)';
  bang.innerHTML = o.map((e) => `<span style="height:${cao}px">${e}</span>`).join('');
  void bang.offsetWidth;
  bang.style.transition = `transform ${thoiGianMs}ms cubic-bezier(.15,.85,.25,1)`;
  bang.style.transform = `translateY(-${cao * (o.length - 1)}px)`;
  timerCau[i] = setTimeout(() => cau.classList.add('dung'), thoiGianMs);
};

// Chạy hiệu ứng 3 cầu theo giờ server; vào muộn giữa chừng thì cầu đã xong hiện luôn kết quả
const chayHieuUngQuay = () => {
  if (!tt?.ketQua || phienDaQuay === tt.phien) return;
  phienDaQuay = tt.phien;
  dangQuay = true;
  timerCau.forEach(clearTimeout);

  const troiQua = bayGioServer() - tt.batDauQuayMs;
  const moiCau = tt.giayMoiCau;
  tt.ketQua.forEach((dich, i) => {
    const batDau = i * moiCau;
    if (troiQua >= batDau + moiCau) {
      datCauTinh(i, dich);
    } else if (troiQua >= batDau) {
      quayMotCau(i, dich, batDau + moiCau - troiQua);
    } else {
      datCauTinh(i, null);
      timerCau[i] = setTimeout(() => quayMotCau(i, dich, moiCau), batDau - troiQua);
    }
  });
  setTimeout(() => { dangQuay = false; }, Math.max(0, tt.giayMoiCau * 3 - troiQua) + 200);
};

// Khi đã sang phiên mới: giữ kết quả phiên trước trên 3 cầu cho tới khi quay phiên tiếp
const hienKetQuaTinh = () => {
  if (dangQuay || !tt?.phienTruoc) return;
  if (tt.giaiDoan === 'CUOC' || tt.giaiDoan === 'KHOA') {
    tt.phienTruoc.ketQua.forEach((id, i) => datCauTinh(i, id));
  } else if (tt.giaiDoan === 'KET_QUA' && phienDaQuay !== tt.phien) {
    // Mở màn đúng lúc kết quả: hiện luôn, không quay lại
    phienDaQuay = tt.phien;
    tt.ketQua?.forEach((id, i) => datCauTinh(i, id));
  }
};

const baoKetQua = () => {
  const pt = tt?.phienTruoc;
  if (!pt) return;
  if (phienDaBaoKetQua === null) { phienDaBaoKetQua = pt.phien; return; }
  if (pt.phien <= phienDaBaoKetQua || dangQuay) return;
  if (tt.giaiDoan !== 'KET_QUA' && pt.phien === tt.phien) return;
  phienDaBaoKetQua = pt.phien;
  taiLaiHoSo().catch(() => {});
  const uid = window.CFSGC_HO_SO?.telegram_id || 'guest';
  const daXemKey = `cfsgc_spin12_da_xem_${uid}`;
  let daXem = [];
  try { daXem = JSON.parse(localStorage.getItem(daXemKey) || '[]'); } catch {}
  if (daXem.includes(Number(pt.phien))) return;

  $('sp12-pp-phien').textContent = String(pt.soPhien ?? ((Number(pt.phien) - 1) % 1000)).padStart(3, '0');
  $('sp12-pp-hinh').textContent = pt.ketQua.map(bieuTuong).join(' ');
  $('sp12-pp-kq').innerHTML = !pt.coCuoc
    ? '<div class="sp12-pp-thang">Bạn không tham gia phiên này</div>'
    : (pt.thangThua > 0
      ? `<div class="sp12-pp-thang">🎉 THẮNG +${gam(pt.thangThua)}</div>`
      : `<div class="sp12-pp-thua">💔 THUA -${gam(pt.cuoc)}</div>`);
  $('sp12-pp-chi-tiet').textContent = pt.coCuoc
    ? `Đã đặt: ${gam(pt.cuoc)}  •  Trả về: ${gam(pt.tra)}`
    : 'Bạn không tham gia phiên này';
  const danhDauDaXem = () => {
    let ds = [];
    try { ds = JSON.parse(localStorage.getItem(daXemKey) || '[]'); } catch {}
    if (!ds.includes(Number(pt.phien))) ds.push(Number(pt.phien));
    localStorage.setItem(daXemKey, JSON.stringify(ds.slice(-100)));
  };
  $('sp12-popup').classList.add('mo');
  $('sp12-pp-dong').onclick = () => { $('sp12-popup').classList.remove('mo'); danhDauDaXem(); };
  setTimeout(() => {
    if ($('sp12-popup').classList.contains('mo')) {
      $('sp12-popup').classList.remove('mo'); danhDauDaXem();
    }
  }, 5000);
};

const nhanTrangThai = (duLieu) => {
  tt = duLieu;
  lechMs = duLieu.nowMs - Date.now();
  const hs = window.CFSGC_HO_SO;
  if (hs) { hs.dau = duLieu.soDu; renderTongQuan(hs); }
  veTrangThai();
  if (tt.giaiDoan === 'QUAY' || tt.giaiDoan === 'KET_QUA') chayHieuUngQuay();
  hienKetQuaTinh();
  baoKetQua();
};

// ---------- Gọi API ----------
const hoiTrangThai = async () => {
  dangHoi = true;
  try {
    nhanTrangThai(await api.get('/game/spin-12-con-giap/trang-thai'));
  } catch (loi) {
    if (loi.message) hienThiToast(loi.message, 'error');
  } finally {
    dangHoi = false;
  }
};

const hanhDong = async (duongDan, body) => {
  try {
    const phanHoi = await api.post(`/game/spin-12-con-giap/${duongDan}`, body);
    nhanTrangThai(phanHoi);
    if (duongDan === 'dat-cuoc') {
      hienThiToast(`Bạn vừa đặt ${rutGonGoi(phanHoi.vuaDat)} • Tổng đã đặt ${rutGonGoi(phanHoi.tongDaDat)} • Tối đa 1M/ô/phiên`, 'success');
    }
  } catch (loi) {
    hienThiToast(loi.message, 'error');
    hoiTrangThai();
  }
};

const datCuoc = (cua) => {
  if (!tt || tt.giaiDoan !== 'CUOC') { hienThiToast('Đã khóa cược, chờ phiên sau.', 'error'); return; }
  hanhDong('dat-cuoc', { cua, soTien: chipDangChon });
};

const moLichSu = async () => {
  try {
    const kq = await api.get('/game/spin-12-con-giap/lich-su');
    const th = kq.tongHop;
    $('sp12-tong-hop').innerHTML = th.soPhien
      ? `Tổng: <b>${th.soPhien}</b> phiên • Thắng: <span class="sp12-thang">${th.soThang}</span> • Thua: <span class="sp12-thua">${th.soThua}</span> • Lãi/Lỗ: <b class="${th.laiLo >= 0 ? 'sp12-thang' : 'sp12-thua'}">${th.laiLo >= 0 ? '+' : ''}${gam(th.laiLo)}</b>`
      : '';
    $('sp12-ds-lich-su').innerHTML = kq.phien.length
      ? kq.phien.map((p) => {
        const thang = p.thangThua > 0;
        return `<div class="sp12-the">
          <div class="sp12-the-tren"><span class="phien">Phiên ${String(p.soPhien ?? ((Number(p.phien) - 1) % 1000)).padStart(3, '0')}</span>
            <span class="kq">${p.ketQua.map(bieuTuong).join(' • ')}</span>
            <span class="sp12-the-tag ${!p.coCuoc ? '' : (thang ? 'w' : 'l')}">${!p.coCuoc ? 'KHÔNG CƯỢC' : (thang ? 'WIN' : 'LOSS')}</span></div>
          <div class="sp12-the-duoi"><div><small>Cược của bạn</small><b>${gam(p.cuoc)}</b></div>
            <div><small>Trả</small><b>${gam(p.tra)}</b></div>
            <div><small>Thắng/Thua</small><b class="${thang ? 'sp12-thang' : 'sp12-thua'}">${thang ? '+' + gam(p.thangThua) : '0'}</b></div></div></div>`;
      }).join('')
      : '<div style="text-align:center;padding:20px;opacity:.8">Chưa có phiên nào.</div>';
    $('sp12-lich-su').classList.add('mo');
  } catch (loi) {
    hienThiToast(loi.message, 'error');
  }
};

// ---------- Vòng đời màn hình ----------
const batDauHoi = () => {
  if (timerHoi) return;
  hoiTrangThai();
  timerHoi = setInterval(hoiTrangThai, CHU_KY_HOI_MS);
  timerDem = setInterval(veDemNguoc, 250);
};

const dungHoi = () => {
  clearInterval(timerHoi);
  clearInterval(timerDem);
  timerHoi = null;
  timerDem = null;
  timerCau.forEach(clearTimeout);
  phienDaQuay = 0;
  dangQuay = false;
  phienDaBaoKetQua = null;
};

export function khoiDong() {
  const khoa = $('sp12-khoa');
  const bat = window.CFSGC_CAU_HINH?.spin12Bat;
  cauHinh = window.CFSGC_CAU_HINH?.spin12;

  if (!bat || !cauHinh) {
    if (khoa) khoa.style.display = 'flex';
    document.querySelectorAll(`#${ID_MAN} button`).forEach((b) => { b.disabled = true; });
    return;
  }
  if (khoa) khoa.style.display = 'none';

  dungLuoi();
  dungChip();

  $('sp12-mo-lich-su').addEventListener('click', moLichSu);
  $('sp12-dong-lich-su').addEventListener('click', () => $('sp12-lich-su').classList.remove('mo'));
  $('sp12-lich-su').addEventListener('click', (e) => { if (e.target.id === 'sp12-lich-su') e.target.classList.remove('mo'); });
  $('sp12-pp-dong').addEventListener('click', () => $('sp12-popup').classList.remove('mo'));

  // Chỉ gọi server khi đang mở màn Spin; rời màn thì dừng để đỡ tốn tài nguyên
  if (document.body.dataset.spin12Standalone === 'true') {
    batDauHoi();
  } else {
    dangKySauMo((screenId) => {
      if (screenId === ID_MAN) batDauHoi();
      else dungHoi();
    });
  }
}
