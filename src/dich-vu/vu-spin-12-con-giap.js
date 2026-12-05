// Spin 12 Con giáp: mọi người chơi chung một phiên chạy theo đồng hồ MÁY CHỦ.
// Kết quả do máy chủ bốc ngẫu nhiên bằng crypto, độc lập với số tiền cược; client chỉ gửi yêu cầu và hiển thị.
const crypto = require('crypto');
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hSpin = require('../mo-hinh/h-spin-12');
const giaoDich = require('./vu-giao-dich');
const hangSo = require('../cau-hinh/hang-so-game');
const log = require('../tien-ich/ghi-log');
const { loi } = require('../tien-ich/loi-nghiep-vu');

const C = hangSo.spin12;
const SO_CUA = C.conGiap.length;
const ID_RONG = SO_CUA - 1;
const SO_CAU = 3;

const chuKyMs = (C.giayCuoc + C.giayKhoa + C.giayQuay + C.giayKetQua) * 1000;
const heSoCua = (cua) => (cua === ID_RONG ? C.heSoRong : C.heSoThuong);
const mangRong = () => Array(SO_CUA).fill(0);

// Mã phiên hiển thị chạy 000-999; khóa phien trong DB vẫn là số tăng đơn điệu
// để không ghi đè cược/lịch sử khi mã hiển thị quay vòng. Phiên chỉ đổi số
// tại ranh giới chu kỳ, tức sau khi thời lượng phiên trước đã kết thúc.
const soPhienHienThi = (phienNoiBo) => ((Number(phienNoiBo) - 1) % 1000 + 1000) % 1000;

// Ghi sổ quỹ theo dòng tiền thực tế. Thu cược làm tăng quỹ; hoàn cược và trả
// thưởng làm giảm quỹ. Các số tổng hợp được lưu riêng để Admin đối soát.
const ghiBienDongQuy = ({ loai, soTien, bienDong, ghiChu }) => {
  const truocDong = db.prepare("SELECT so_du FROM quy_game WHERE ma_game = 'spin12'").get();
  const truoc = truocDong ? Number(truocDong.so_du) : 0;
  const sau = truoc + bienDong;
  db.prepare(`UPDATE quy_game SET
      so_du = ?,
      tong_thu_cuoc = tong_thu_cuoc + ?,
      tong_tra_thuong = tong_tra_thuong + ?,
      tong_hoan_cuoc = tong_hoan_cuoc + ?,
      thoi_diem_cap_nhat = ?
    WHERE ma_game = 'spin12'`).run(
      sau,
      loai === 'thu_cuoc' ? soTien : 0,
      loai === 'tra_thuong' ? soTien : 0,
      loai === 'hoan_cuoc' ? soTien : 0,
      Math.floor(Date.now() / 1000)
    );
  db.prepare(`INSERT INTO lich_su_quy_game
    (ma_game, loai, so_tien, so_du_truoc, so_du_sau, ghi_chu, nguoi_thuc_hien, thoi_diem)
    VALUES ('spin12', ?, ?, ?, ?, ?, 'system', ?)`).run(
      loai, soTien, truoc, sau, ghiChu, Math.floor(Date.now() / 1000)
    );
};

// ---------- Đồng hồ phiên ----------
const layThoiGian = (nowMs = Date.now()) => {
  const viTri = nowMs - C.moc;
  const chiSo = Math.floor(viTri / chuKyMs);
  const batDauPhienMs = C.moc + chiSo * chuKyMs;
  const t = nowMs - batDauPhienMs;

  const hetCuoc = C.giayCuoc * 1000;
  const hetKhoa = hetCuoc + C.giayKhoa * 1000;
  const hetQuay = hetKhoa + C.giayQuay * 1000;

  let giaiDoan = 'KET_QUA';
  let hetGiaiDoanMs = batDauPhienMs + chuKyMs;
  if (t < hetCuoc) { giaiDoan = 'CUOC'; hetGiaiDoanMs = batDauPhienMs + hetCuoc; }
  else if (t < hetKhoa) { giaiDoan = 'KHOA'; hetGiaiDoanMs = batDauPhienMs + hetKhoa; }
  else if (t < hetQuay) { giaiDoan = 'QUAY'; hetGiaiDoanMs = batDauPhienMs + hetQuay; }

  return {
    nowMs,
    phien: chiSo + 1,
    giaiDoan,
    hetGiaiDoanMs,
    batDauQuayMs: batDauPhienMs + hetKhoa
  };
};

// Phiên mới nhất đã quay xong (animation kết thúc) nên được tất toán
const phienDaXong = (tg) => (tg.giaiDoan === 'KET_QUA' ? tg.phien : tg.phien - 1);

// ---------- Kết quả ----------
const trongSoCua = C.conGiap.map((g) => (g.id === ID_RONG ? C.trongSoRong : C.trongSoThuong));
const tongTrongSo = trongSoCua.reduce((a, b) => a + b, 0);

const bocMotCau = () => {
  let r = crypto.randomInt(tongTrongSo);
  for (let i = 0; i < SO_CUA; i += 1) {
    if (r < trongSoCua[i]) return i;
    r -= trongSoCua[i];
  }
  return 0;
};

const docKetQua = (dong) => dong.ket_qua.split(',').map(Number);

// Lấy kết quả phiên; chưa có thì bốc và lưu (chỉ gọi cho phiên đã tới giai đoạn quay)
const layHoacTaoKetQua = (phien) => {
  let dong = hSpin.timPhien(phien);
  if (!dong) {
    hSpin.themPhien(phien, Array.from({ length: SO_CAU }, bocMotCau));
    dong = hSpin.timPhien(phien);
  }
  return docKetQua(dong);
};

const tinhTienTra = (cuoc, ketQua) =>
  cuoc.reduce((tong, { cua, so_tien: soTien }) => {
    const soCau = ketQua.filter((k) => k === cua).length;
    return tong + (soCau ? Math.floor(soTien * heSoCua(cua) * soCau) : 0);
  }, 0);

// ---------- Tất toán ----------
const tatToanPhien = (phien) =>
  db.transaction(() => {
    const dong = hSpin.timPhien(phien) || null;
    if (dong && dong.da_tat_toan) return;

    const ketQua = layHoacTaoKetQua(phien);
    const tatCa = hSpin.cuocTatCaTrongPhien(phien);
    const theoNguoi = new Map();
    tatCa.forEach((c) => {
      if (!theoNguoi.has(c.telegram_id)) theoNguoi.set(c.telegram_id, []);
      theoNguoi.get(c.telegram_id).push(c);
    });

    let tongCuocPhien = 0;
    let tongTraPhien = 0;
    theoNguoi.forEach((cuoc, telegramId) => {
      const tongCuoc = cuoc.reduce((a, c) => a + c.so_tien, 0);
      const tongTra = tinhTienTra(cuoc, ketQua);
      tongCuocPhien += tongCuoc;
      tongTraPhien += tongTra;

      if (tongTra > 0) {
        const nc = hNguoiChoi.timTheoId(telegramId);
        if (nc) {
          // Quỹ được phép âm; không dùng số dư quỹ để chặn khoản thưởng hợp lệ.
          ghiBienDongQuy({
            loai: 'tra_thuong', soTien: tongTra, bienDong: -tongTra,
            ghiChu: `Trả thưởng phiên ${phien} cho người chơi ${telegramId}`
          });

          hNguoiChoi.capNhat(telegramId, { dau: nc.dau + tongTra });
          giaoDich.ghiGiaoDich({
            telegramId,
            loai: 'spin12_thuong',
            moTa: `Spin 12 Con giáp phiên ${phien}: trúng thưởng`,
            dauThayDoi: tongTra,
            soDuDau: nc.dau + tongTra,
            thamChieu: String(phien)
          }, db);
        }
      }
      hSpin.themLichSu({ telegramId, phien, ketQua: ketQua.join(','), tongCuoc, tongTra });
    });

    hSpin.danhDauTatToan(phien, tongCuocPhien, tongTraPhien);
  })();

const tatToanDenHienTai = (tg) => {
  const toiPhien = phienDaXong(tg);
  hSpin.phienChuaTatToan(toiPhien).forEach((phien) => {
    try {
      tatToanPhien(phien);
    } catch (e) {
      log.logError(`Tất toán Spin 12 phiên ${phien} thất bại`, e);
    }
  });
};

// ---------- Trạng thái trả về cho client ----------
const mangTheoCua = (dongs, truongSo) => {
  const m = mangRong();
  dongs.forEach((d) => { m[d.cua] = d[truongSo]; });
  return m;
};

const dungTrangThai = (telegramId, tg) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  const cuocCuaToi = mangTheoCua(hSpin.cuocCuaNguoi(telegramId, tg.phien), 'so_tien');
  const tongCuoc = mangTheoCua(hSpin.tongCuocTheoCua(tg.phien), 'tong');

  const daQuay = tg.giaiDoan === 'QUAY' || tg.giaiDoan === 'KET_QUA';
  const ketQua = daQuay ? layHoacTaoKetQua(tg.phien) : null;
  const tongPhienHoanThanh = hSpin.demPhienDaHoanThanh();
  const phienDangHienThiDaChot = tg.giaiDoan === 'KET_QUA' && Boolean(hSpin.timPhien(tg.phien)?.da_tat_toan);
  const soPhienDangHienThi = ((tongPhienHoanThanh - (phienDangHienThiDaChot ? 1 : 0)) % 1000 + 1000) % 1000;

  // Phiên vừa kết thúc gần nhất (để hiện kết quả/popup và dòng "phiên trước")
  const phienTruocId = phienDaXong(tg);
  let phienTruoc = null;
  if (phienTruocId >= 1) {
    const ketQuaTruoc = layHoacTaoKetQua(phienTruocId);
    const ls = hSpin.lichSuMotPhien(telegramId, phienTruocId);
    phienTruoc = {
      phien: phienTruocId,
      soPhien: soPhienHienThi(phienTruocId),
      ketQua: ketQuaTruoc,
      coCuoc: Boolean(ls),
      cuoc: ls ? ls.tong_cuoc : 0,
      tra: ls ? ls.tong_tra : 0,
      thangThua: ls ? ls.thang_thua : 0
    };
  }

  return {
    nowMs: tg.nowMs,
    phien: tg.phien, // ID nội bộ duy nhất, dùng cho cược/API/đối soát
    soPhien: soPhienDangHienThi, // chỉ đổi sau khi database xác nhận tất toán
    giaiDoan: tg.giaiDoan,
    hetGiaiDoanMs: tg.hetGiaiDoanMs,
    batDauQuayMs: tg.batDauQuayMs,
    giayMoiCau: Math.round((C.giayQuay * 1000) / SO_CAU),
    ketQua,
    cuocCuaToi,
    tongCuoc,
    soDu: nc ? Math.floor(nc.dau) : 0,
    phienTruoc
  };
};

const damBaoPhienHienTai = (tg = layThoiGian()) => {
  // Tạo bản ghi ngay đầu vòng cược, kể cả khi chưa có ai truy cập hoặc đặt cược.
  const dong = hSpin.timPhien(tg.phien);
  if (!dong) hSpin.themPhien(tg.phien, Array.from({ length: SO_CAU }, bocMotCau));
};

const trangThai = (telegramId) => {
  const tg = layThoiGian();
  damBaoPhienHienTai(tg);
  tatToanDenHienTai(tg);
  return dungTrangThai(telegramId, tg);
};

// Dữ liệu tổng hợp cho Inbox Quản Lý; thiếu dữ liệu quỹ thì báo lỗi, không tự thay bằng 0.
const duLieuQuanLy = () => {
  const tg = layThoiGian();
  damBaoPhienHienTai(tg);
  tatToanDenHienTai(tg);
  const quy = db.prepare(`SELECT so_du, so_du_ban_dau FROM quy_game WHERE ma_game = 'spin12'`).get();
  if (!quy || !Number.isFinite(Number(quy.so_du))) {
    throw new Error('Thiếu dữ liệu quỹ Spin12 trong database.');
  }
  let quyBanDau = quy.so_du_ban_dau == null ? null : Number(quy.so_du_ban_dau);
  if (quyBanDau == null || !Number.isFinite(quyBanDau) || quyBanDau === 0) {
    // Khôi phục từ sổ cái: số dư hiện tại trừ tiền bơm và tiền cược, cộng lại thưởng/hoàn cược.
    const soCai = db.prepare(`SELECT
      COALESCE(SUM(CASE WHEN loai = 'bom_quy' THEN so_tien ELSE 0 END), 0) AS bom,
      COALESCE(SUM(CASE WHEN loai = 'thu_cuoc' THEN so_tien ELSE 0 END), 0) AS thu,
      COALESCE(SUM(CASE WHEN loai = 'tra_thuong' THEN so_tien ELSE 0 END), 0) AS tra,
      COALESCE(SUM(CASE WHEN loai = 'hoan_cuoc' THEN so_tien ELSE 0 END), 0) AS hoan
      FROM lich_su_quy_game WHERE ma_game = 'spin12'`).get();
    const cacSo = [quy.so_du, soCai.bom, soCai.thu, soCai.tra, soCai.hoan].map(Number);
    if (cacSo.some((n) => !Number.isFinite(n))) throw new Error('Sổ cái quỹ Spin12 thiếu dữ liệu hợp lệ.');
    quyBanDau = cacSo[0] - cacSo[1] - cacSo[2] + cacSo[3] + cacSo[4];
  }
  const tongCuoc = mangTheoCua(hSpin.tongCuocTheoCua(tg.phien), 'tong');
  const phienTruocId = phienDaXong(tg);
  let phienTruoc = null;
  if (phienTruocId >= 1) {
    const dong = hSpin.timPhien(phienTruocId);
    if (dong) {
      const tongCuocTruoc = hSpin.tongCuocTheoCua(phienTruocId);
      const soCuaCoCuoc = tongCuocTruoc.filter((c) => Number(c.tong) > 0).length;
      phienTruoc = {
        phienNoiBo: phienTruocId,
        gio: dong.thoi_diem,
        ketQua: docKetQua(dong),
        soCuaCoCuoc: soCuaCoCuoc || 1,
        daTatToan: Boolean(dong.da_tat_toan)
      };
    }
  }
  const demHoanThanh = hSpin.demPhienDaHoanThanh();
  const phienHienTaiDaChot = tg.giaiDoan === 'KET_QUA' && Boolean(hSpin.timPhien(tg.phien)?.da_tat_toan);
  const soPhien = ((demHoanThanh - (phienHienTaiDaChot ? 1 : 0)) % 1000 + 1000) % 1000;
  return {
    phienNoiBo: tg.phien,
    phien: String(soPhien).padStart(3, '0'),
    giaiDoan: tg.giaiDoan,
    conGiay: Math.max(0, Math.ceil((tg.hetGiaiDoanMs - tg.nowMs) / 1000)),
    cuocHienTai: tongCuoc,
    quyHienTai: Number(quy.so_du),
    quyBanDau,
    phienTruoc
  };
};

// ---------- Hành động của người chơi ----------
const kiemTraDangCuoc = (tg) => {
  if (tg.giaiDoan !== 'CUOC') throw loi('Đã khóa cược, chờ phiên sau.', 'DA_KHOA_CUOC', 400);
};

const hanMucCua = (cua) => (cua === ID_RONG ? C.cuocToiDaRong : C.cuocToiDaMoiCua);

const datCuoc = (telegramId, cua, soTien) => {
  if (!Number.isInteger(cua) || cua < 0 || cua >= SO_CUA) throw loi('Cửa cược không hợp lệ.', 'CUA_KHONG_HOP_LE', 400);
  if (!C.mucCuoc.includes(soTien)) throw loi('Mức cược không hợp lệ.', 'MUC_CUOC_KHONG_HOP_LE', 400);

  const tg = layThoiGian();
  tatToanDenHienTai(tg);
  kiemTraDangCuoc(tg);

  let vuaDat = 0;
  let tongDaDat = 0;
  db.transaction(() => {
    const nc = hNguoiChoi.timTheoId(telegramId);
    if (!nc) throw loi('Không tìm thấy tài khoản người chơi.', 'KHONG_TIM_THAY_NGUOI_CHOI', 404);

    const daCuoc = hSpin.cuocCuaNguoi(telegramId, tg.phien).find((c) => c.cua === cua)?.so_tien || 0;
    const conDuocDat = Math.max(0, hanMucCua(cua) - daCuoc);
    vuaDat = Math.min(soTien, conDuocDat);
    if (vuaDat <= 0) throw loi('Ô này đã đạt giới hạn 1.000.000 Gói trong phiên.', 'VUOT_HAN_MUC', 400);
    if (nc.dau < vuaDat) throw loi('Số dư không đủ để đặt mức cược được chấp nhận.', 'KHONG_DU_SO_DU', 400);

    tongDaDat = daCuoc + vuaDat;
    hNguoiChoi.capNhat(telegramId, { dau: nc.dau - vuaDat });
    hSpin.congCuoc(telegramId, tg.phien, cua, vuaDat);
    ghiBienDongQuy({
      loai: 'thu_cuoc', soTien: vuaDat, bienDong: vuaDat,
      ghiChu: `Thu cược phiên ${tg.phien} từ người chơi ${telegramId}`
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'spin12_cuoc',
      moTa: `Spin 12 Con giáp phiên ${tg.phien}: cược ${C.conGiap[cua].ten}`,
      dauThayDoi: -vuaDat,
      soDuDau: nc.dau - vuaDat,
      thamChieu: String(tg.phien)
    }, db);
  })();

  return { ...dungTrangThai(telegramId, tg), vuaDat, tongDaDat, cua };
};

const xoaCuoc = (telegramId) => {
  const tg = layThoiGian();
  tatToanDenHienTai(tg);
  kiemTraDangCuoc(tg);

  db.transaction(() => {
    const cuoc = hSpin.cuocCuaNguoi(telegramId, tg.phien);
    const hoan = cuoc.reduce((a, c) => a + c.so_tien, 0);
    if (!hoan) return;
    const nc = hNguoiChoi.timTheoId(telegramId);
    hNguoiChoi.capNhat(telegramId, { dau: nc.dau + hoan });
    hSpin.xoaCuocNguoi(telegramId, tg.phien);
    ghiBienDongQuy({
      loai: 'hoan_cuoc', soTien: hoan, bienDong: -hoan,
      ghiChu: `Hoàn cược phiên ${tg.phien} cho người chơi ${telegramId}`
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'spin12_hoan',
      moTa: `Spin 12 Con giáp phiên ${tg.phien}: xóa cược, hoàn tiền`,
      dauThayDoi: hoan,
      soDuDau: nc.dau + hoan,
      thamChieu: String(tg.phien)
    }, db);
  })();

  return dungTrangThai(telegramId, tg);
};

const cuocLai = (telegramId) => {
  const tg = layThoiGian();
  tatToanDenHienTai(tg);
  kiemTraDangCuoc(tg);

  db.transaction(() => {
    if (hSpin.cuocCuaNguoi(telegramId, tg.phien).length) {
      throw loi('Phiên này bạn đã đặt cược, hãy bấm Xóa cược trước khi cược lại.', 'DA_CO_CUOC', 400);
    }
    const cu = hSpin.cuocPhienTruoc(telegramId, tg.phien);
    if (!cu.length) throw loi('Chưa có cược cũ để cược lại.', 'CHUA_CO_CUOC_CU', 400);
    if (cu.some((c) => c.so_tien > hanMucCua(c.cua))) {
      throw loi('Cược cũ vượt hạn mức hiện tại.', 'VUOT_HAN_MUC', 400);
    }

    const tong = cu.reduce((a, c) => a + c.so_tien, 0);
    const nc = hNguoiChoi.timTheoId(telegramId);
    if (!nc || nc.dau < tong) throw loi('Số dư không đủ để cược lại.', 'KHONG_DU_SO_DU', 400);

    hNguoiChoi.capNhat(telegramId, { dau: nc.dau - tong });
    cu.forEach((c) => hSpin.congCuoc(telegramId, tg.phien, c.cua, c.so_tien));
    ghiBienDongQuy({
      loai: 'thu_cuoc', soTien: tong, bienDong: tong,
      ghiChu: `Thu cược lại phiên ${tg.phien} từ người chơi ${telegramId}`
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'spin12_cuoc',
      moTa: `Spin 12 Con giáp phiên ${tg.phien}: cược lại`,
      dauThayDoi: -tong,
      soDuDau: nc.dau - tong,
      thamChieu: String(tg.phien)
    }, db);
  })();

  return dungTrangThai(telegramId, tg);
};

const lichSu = (telegramId) => {
  const tg = layThoiGian();
  damBaoPhienHienTai(tg);
  tatToanDenHienTai(tg);
  const caNhan = new Map(hSpin.lichSuNguoi(telegramId, C.soPhienLichSu).map((d) => [d.phien, d]));
  const phien = hSpin.lichSuPhienChung(20).map((d) => {
    const ls = caNhan.get(d.phien);
    return {
      phien: d.phien,
      soPhien: soPhienHienThi(d.phien),
      ketQua: d.ket_qua.split(',').map(Number),
      cuoc: ls ? ls.tong_cuoc : 0,
      tra: ls ? ls.tong_tra : 0,
      thangThua: ls ? ls.thang_thua : 0,
      coCuoc: Boolean(ls),
      tongCuocPhien: d.tong_cuoc,
      tongTraPhien: d.tong_tra,
      daTatToan: Boolean(d.da_tat_toan)
    };
  });
  const daCuoc = phien.filter((p) => p.coCuoc);
  return {
    phien,
    tongHop: {
      soPhien: daCuoc.length,
      soThang: daCuoc.filter((p) => p.thangThua > 0).length,
      soThua: daCuoc.filter((p) => p.thangThua <= 0).length,
      laiLo: daCuoc.reduce((a, p) => a + p.thangThua, 0)
    }
  };
};

// Tự tất toán nền để số dư được cộng ngay cả khi người chơi đã rời màn hình
let boDem = 0;
const batDauTuDongTatToan = () => {
  const timer = setInterval(() => {
    try {
      const tg = layThoiGian();
      damBaoPhienHienTai(tg);
      tatToanDenHienTai(tg);
      boDem += 1;
      if (boDem % 60 === 0) hSpin.donDep(tg.phien - C.soPhienGiuLai);
    } catch (e) {
      log.logError('Tự tất toán Spin 12 lỗi', e);
    }
  }, 5000);
  timer.unref?.();
  return timer;
};

module.exports = {
  layThoiGian, trangThai, datCuoc, xoaCuoc, cuocLai, lichSu, batDauTuDongTatToan, duLieuQuanLy,
  // Xuất để kiểm thử
  tatToanPhien, tinhTienTra, bocMotCau
};
