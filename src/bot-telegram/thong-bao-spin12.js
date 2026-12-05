// Inbox riêng cho Quản Lý Spin12. Mỗi mốc tạo một tin Telegram mới, không sửa tin cũ.
const db = require('../cau-hinh/ket-noi-db');
const cauHinh = require('../cau-hinh/nap-moi-truong');
const vuSpin = require('../dich-vu/vu-spin-12-con-giap');
const { layBot } = require('./khoi-tao-bot');
const log = require('../tien-ich/ghi-log');

const CHU_KY_MS = 500;
const CAC_MOC = [30, 15, 3];
const laSoHopLe = (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
let timer = null;
let dangXuLy = false;

const rutGon = (giaTri) => {
  const value = Number(giaTri);
  if (!Number.isFinite(value)) throw new Error('Số tiền báo cáo không hợp lệ.');
  const n = Math.trunc(value);
  const dau = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs < 1000) return `${dau}${abs}`;
  if (abs < 1000000) {
    const k = abs / 1000;
    return `${dau}${Number.isInteger(k) ? k : Number(k.toFixed(3))}k`;
  }
  const m = Math.floor(abs / 1000000);
  const k = Math.floor((abs % 1000000) / 1000);
  const du = abs % 1000;
  return `${dau}${m}M${k || du ? String(k).padStart(3, '0') : ''}${du ? `.${String(du).padStart(3, '0')}` : ''}`;
};

const gioHHMM = (timestamp) => new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
}).format(new Date(Number(timestamp) * 1000));

const tenCua = ['Tý', 'Sửu', 'Dần', 'Mão', 'Hợi', 'Rắn', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Rồng'];

// Claim trong DB trước khi gọi Telegram để tránh hai tick cùng gửi một mốc.
const nhanQuyenGui = (phien, loai) => db.transaction(() => {
  const now = Math.floor(Date.now() / 1000);
  const dong = db.prepare('SELECT * FROM spin12_thong_bao_quan_ly WHERE phien = ? AND loai = ?').get(phien, loai);
  if (!dong) {
    db.prepare(`INSERT INTO spin12_thong_bao_quan_ly
      (phien, loai, trang_thai, so_lan_thu, thoi_diem_cap_nhat)
      VALUES (?, ?, 'sending', 1, ?)`).run(phien, loai, now);
    return true;
  }
  const laSnapshot = String(loai).startsWith('snapshot_');
  if (dong.trang_thai === 'sent') return false;
  if (dong.trang_thai === 'sending' && now - dong.thoi_diem_cap_nhat < (laSnapshot ? 5 : 90)) return false;
  if (dong.trang_thai === 'error' && now - dong.thoi_diem_cap_nhat < (laSnapshot ? 1 : 30)) return false;
  db.prepare(`UPDATE spin12_thong_bao_quan_ly SET trang_thai = 'sending',
    so_lan_thu = so_lan_thu + 1, loi_cuoi = NULL, thoi_diem_cap_nhat = ?
    WHERE phien = ? AND loai = ?`).run(now, phien, loai);
  return true;
})();

const danhDauGuiThanhCong = (phien, loai) => db.prepare(`UPDATE spin12_thong_bao_quan_ly
  SET trang_thai = 'sent', loi_cuoi = NULL, thoi_diem_cap_nhat = ?
  WHERE phien = ? AND loai = ?`).run(Math.floor(Date.now() / 1000), phien, loai);

const danhDauGuiLoi = (phien, loai, error) => db.prepare(`UPDATE spin12_thong_bao_quan_ly
  SET trang_thai = 'error', loi_cuoi = ?, thoi_diem_cap_nhat = ?
  WHERE phien = ? AND loai = ?`).run(String(error?.message || error).slice(0, 1000), Math.floor(Date.now() / 1000), phien, loai);

const guiTinMoi = async (bot, uid, phienKhoa, loai, noiDung) => {
  if (!nhanQuyenGui(phienKhoa, loai)) return;
  try {
    await bot.telegram.sendMessage(uid, noiDung, { disable_web_page_preview: true });
    danhDauGuiThanhCong(phienKhoa, loai);
    log.logInfo(`Spin12 Inbox: đã gửi ${loai} cho Quản Lý, phiên nội bộ ${phienKhoa}.`);
  } catch (error) {
    danhDauGuiLoi(phienKhoa, loai, error);
    log.logError(`Spin12 Inbox: gửi ${loai} thất bại. Kiểm tra UID và việc Quản Lý đã nhấn /start.`, error);
  }
};

const taoTinPhienTruoc = (duLieu) => {
  const p = duLieu.phienTruoc;
  if (!p || !p.daTatToan) return null;
  if (!Array.isArray(p.ketQua) || p.ketQua.length !== 3 || !laSoHopLe(p.gio) ||
      !laSoHopLe(p.soCuaCoCuoc)) throw new Error('Dữ liệu phiên trước không đầy đủ.');
  return [
    `🎰 SPIN12 — THÔNG TIN PHIÊN TRƯỚC`,
    `phien: ${duLieu.phien}`,
    `phienNoiBo: ${duLieu.phienNoiBo}`,
    `mocGui: phiên mới bắt đầu, sau khi phiên trước tất toán`,
    `gioPhienTruoc: ${gioHHMM(p.gio)}`, 
    `ketQuaPhienTruoc: [${p.ketQua.join(', ')}]`,
    `cuocPhienTruoc: ${p.soCuaCoCuoc}`
  ].join('\n');
};

const taoTinSnapshot = (duLieu, moc) => {
  if (!Array.isArray(duLieu.cuocHienTai) || duLieu.cuocHienTai.length !== 12 ||
      !duLieu.cuocHienTai.every(laSoHopLe) ||
      !laSoHopLe(duLieu.quyHienTai) || !laSoHopLe(duLieu.quyBanDau)) {
    throw new Error('Thiếu dữ liệu cược 12 cửa hoặc dữ liệu quỹ; không tự thay bằng 0.');
  }
  const dong = [
    `🎰 SPIN12 — CẬP NHẬT CƯỢC (còn ${moc}s)`,
    `phien: ${duLieu.phien}`,
    `phienNoiBo: ${duLieu.phienNoiBo}`,
    `mocGui: ${moc}s trước khóa cược`,
    'cuocHienTai (TT = tổng cược của tất cả người chơi):'
  ];
  for (let id = 0; id < 12; id += 1) {
    dong.push(`${id} — ${tenCua[id]}: ${rutGon(duLieu.cuocHienTai[id])} Gói`);
  }
  dong.push(`quyHienTai: ${rutGon(duLieu.quyHienTai)} Gói`);
  dong.push(`quyBanDau: ${rutGon(duLieu.quyBanDau)} Gói`);
  return dong.join('\n');
};

const xuLyMotNhip = async () => {
  if (dangXuLy) return;
  dangXuLy = true;
  try {
    const bot = layBot();
    const uid = cauHinh.spin12ManagerUid;
    if (!bot || !uid) return;
    const duLieu = vuSpin.duLieuQuanLy();
    if (duLieu.giaiDoan !== 'CUOC') return;

    const tinTruoc = taoTinPhienTruoc(duLieu);
    if (tinTruoc && duLieu.phienNoiBo > 1) {
      await guiTinMoi(bot, uid, duLieu.phienNoiBo - 1, 'phien_truoc', tinTruoc);
    }
    for (const moc of CAC_MOC) {
      if (duLieu.conGiay <= moc && duLieu.conGiay > moc - 2) {
        const noiDung = taoTinSnapshot(duLieu, moc);
        await guiTinMoi(bot, uid, duLieu.phienNoiBo, `snapshot_${moc}`, noiDung);
      }
    }
  } catch (error) {
    log.logError('Spin12 Inbox: không lấy được dữ liệu phiên/quỹ để gửi Quản Lý.', error);
  } finally {
    dangXuLy = false;
  }
};

const batDauThongBaoSpin12 = () => {
  if (!cauHinh.spin12ManagerUid) {
    log.logInfo('SPIN12_MANAGER_UID chưa cấu hình: Inbox Quản Lý Spin12 chưa bật.');
    return null;
  }
  if (!/^\d+$/.test(cauHinh.spin12ManagerUid)) {
    log.logError('SPIN12_MANAGER_UID không hợp lệ: cần Telegram numeric user ID.');
    return null;
  }
  if (timer) return timer;
  timer = setInterval(xuLyMotNhip, CHU_KY_MS);
  timer.unref?.();
  xuLyMotNhip();
  log.logInfo('Đã bật bộ lập lịch Telegram Inbox Spin12. Quản Lý cần nhấn /start với bot.');
  return timer;
};

module.exports = { batDauThongBaoSpin12 };
