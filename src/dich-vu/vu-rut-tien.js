// Rút tiền thủ công: tạo đơn chờ duyệt, giữ chỗ số dư, admin xử lý; không tự động chi tiền
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hDonRut = require('../mo-hinh/h-don-rut');
const hNganHang = require('../mo-hinh/h-ngan-hang');
const hCauHinh = require('../mo-hinh/h-cau-hinh');
const hAdmin = require('../mo-hinh/h-admin');
const giaoDich = require('./vu-giao-dich');
const baoMat = require('./vu-bao-mat');
const { coTinhNang } = require('../cau-hinh/tinh-nang');
const { genMaDonRut, genIdIdempotency } = require('../tien-ich/sinh-ma');
const { loi } = require('../tien-ich/loi-nghiep-vu');

const lienKet = (telegramId, { chuTaiKhoan, soTaiKhoan }) => {
  if (hNganHang.lay(telegramId)) {
    throw loi('Ngân hàng VCB chỉ được liên kết một lần.', 'DA_LIEN_KET', 409);
  }
  const chu = String(chuTaiKhoan || '').trim().toUpperCase();
  const so = String(soTaiKhoan || '').trim();
  if (chu.length < 4 || so.length < 6) {
    throw loi('Vui lòng nhập đầy đủ Chủ tài khoản và Số tài khoản VCB hợp lệ.', 'DU_LIEU_KHONG_HOP_LE', 400);
  }
  hNganHang.luu({
    telegramId,
    tenChu: baoMat.maChuoi(chu),
    soTk: baoMat.maChuoi(so),
    nganHang: 'VCB',
    thoiDiem: Math.floor(Date.now() / 1000)
  });
  return thongTinNganHang(telegramId);
};

const thongTinNganHang = (telegramId) => {
  const dong = hNganHang.lay(telegramId);
  if (!dong) return { daLienKet: false };
  return {
    daLienKet: true,
    nganHang: dong.ngan_hang,
    chuTaiKhoan: baoMat.giaiChuoi(dong.ten_chu_ma_hoa),
    soTaiKhoanChe: baoMat.cheSoTaiKhoan(baoMat.giaiChuoi(dong.so_tk_ma_hoa))
  };
};

const taoDon = (telegramId, { soTien, idIdempotency }) => {
  if (!coTinhNang('rutTien')) {
    throw loi('Tính năng rút tiền tạm tắt bảo trì.', 'TINH_NANG_TAM_NGUNG', 403);
  }
  const thongTin = hNganHang.lay(telegramId);
  if (!thongTin) throw loi('Vui lòng liên kết ngân hàng VCB trước khi rút.', 'CHUA_LIEN_KET', 400);
  if (!Number.isInteger(soTien) || soTien <= 0) {
    throw loi('Số tiền rút không hợp lệ.', 'SO_TIEN_KHONG_HOP_LE', 400);
  }

  const nc = hNguoiChoi.timTheoId(telegramId);
  if (hDonRut.coDonChoDuyet(telegramId)) {
    throw loi('Bạn đang có đơn chờ duyệt, vui lòng xử lý xong trước.', 'CO_DON_TREO', 409);
  }
  const toiThieu = hCauHinh.soNguyen('rut_toi_thieu', 0);
  const toiDa = hCauHinh.soNguyen('rut_toi_da', 0);
  if (toiThieu > 0 && soTien < toiThieu) {
    throw loi(`Mức rút tối thiểu là ${toiThieu}₫.`, 'DUOI_MUC_TOI_THIEU', 400);
  }
  if (toiDa > 0 && soTien > toiDa) {
    throw loi(`Mức rút tối đa mỗi đơn là ${toiDa}₫.`, 'VOT_MUC_TOI_DA', 400);
  }
  if (nc.vnd_noi_bo < soTien) {
    throw loi('Số dư VND nội bộ không đủ để rút.', 'DU_DU_VND', 400);
  }

  const khoaTrung = idIdempotency || genIdIdempotency();
  if (hDonRut.layTheoIdempotency(khoaTrung)) {
    throw loi('Yêu cầu này đã được gửi trước đó.', 'TRUNG_YEU_CAU', 409);
  }

  return db.transaction(() => {
    const maDon = genMaDonRut();
    hDonRut.them({
      maDon,
      telegramId,
      soTien,
      tenChuMaHoa: thongTin.ten_chu_ma_hoa,
      soTkMaHoa: thongTin.so_tk_ma_hoa,
      nganHang: thongTin.ngan_hang,
      noiGiuCho: soTien,
      idIdempotency: khoaTrung
    });
    hNguoiChoi.capNhat(telegramId, { vnd_noi_bo: nc.vnd_noi_bo - soTien });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'rut_giu_cho',
      moTa: 'Giữ chỗ đơn rút ' + maDon,
      vndThayDoi: -soTien,
      soDuDau: nc.dau,
      thamChieu: maDon
    }, db);
    return { maDon, trangThai: 'cho_duyet' };
  })();
};

const lichSuCuaNguoi = (telegramId) =>
  hDonRut.layCuaNguoi(telegramId).map((d) => ({
    maDon: d.ma_don,
    soTien: d.so_tien,
    nganHang: d.ngan_hang,
    soTaiKhoanChe: baoMat.cheSoTaiKhoan(baoMat.giaiChuoi(d.so_tk_ma_hoa)),
    trangThai: d.trang_thai,
    thoiDiemTao: d.thoi_diem_tao
  }));

const danhSachChoDuyet = () =>
  hDonRut.layChoDuyet().map((d) => ({
    maDon: d.ma_don,
    telegramId: d.telegram_id,
    tenNguoiChoi: (hNguoiChoi.timTheoId(d.telegram_id) || {}).ten_hien_thi || `ID ${d.telegram_id}`,
    soTien: d.so_tien,
    nganHang: d.ngan_hang,
    chuTaiKhoan: baoMat.giaiChuoi(d.ten_chu_ma_hoa),
    soTaiKhoan: baoMat.giaiChuoi(d.so_tk_ma_hoa),
    thoiDiemTao: d.thoi_diem_tao
  }));

const xuLyDon = (maDon, ketQua, nguoiDuyet, ghiChu) =>
  db.transaction(() => {
    const don = hDonRut.layTheoMa(maDon);
    if (!don) throw loi('Không tìm thấy đơn rút.', 'KHONG_TIM_THAY_DON', 404);
    if (don.trang_thai !== 'cho_duyet') throw loi('Đơn này đã được xử lý.', 'DON_DA_XU_LY', 409);

    if (ketQua === 'da_tra') {
      hDonRut.capTrangThai(maDon, 'da_tra', { nguoiDuyet, ghiChu });
    } else {
      const nc = hNguoiChoi.timTheoId(don.telegram_id);
      hNguoiChoi.capNhat(don.telegram_id, { vnd_noi_bo: nc.vnd_noi_bo + don.noi_giu_cho });
      hDonRut.capTrangThai(maDon, 'tu_choi', { nguoiDuyet, ghiChu });
      giaoDich.ghiGiaoDich({
        telegramId: don.telegram_id,
        loai: 'rut_hoan_giu_cho',
        moTa: 'Hoàn giữ chỗ đơn ' + maDon,
        vndThayDoi: don.noi_giu_cho,
        soDuDau: nc.dau,
        thamChieu: maDon
      }, db);
    }

    hAdmin.ghiNhatKy({
      hanhDong: 'xu_ly_don_rut',
      doiTuong: maDon,
      chiTieu: `${ketQua} | ${ghiChu || ''}`,
      nguoiThucHien: nguoiDuyet
    });
    return { maDon, trangThai: ketQua };
  })();

module.exports = { lienKet, thongTinNganHang, taoDon, lichSuCuaNguoi, danhSachChoDuyet, xuLyDon };
