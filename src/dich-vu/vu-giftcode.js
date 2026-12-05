// Đổi giftcode: kiểm tra tồn tại, hạn dùng, lượt dùng và chống dùng trùng phía server
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hGiftcode = require('../mo-hinh/h-giftcode');
const giaoDich = require('./vu-giao-dich');
const { nowSec } = require('../tien-ich/dinh-dang');
const { loi } = require('../tien-ich/loi-nghiep-vu');

const doiMa = (telegramId, maRaw) =>
  db.transaction(() => {
    const ma = String(maRaw || '').trim().toUpperCase();
    if (!ma) throw loi('Vui lòng nhập mã code.', 'THIEU_MA', 400);
    if (hGiftcode.daDungRoi(telegramId, ma)) {
      throw loi('Mã code này đã được sử dụng.', 'MA_DUNG_ROI', 400);
    }

    const code = hGiftcode.layTheoMa(ma);
    const bayGio = nowSec();
    if (!code || !code.kich_hoat) {
      throw loi('Mã code không hợp lệ hoặc đã ngừng hoạt động.', 'MA_KHONG_HOP_LE', 400);
    }
    if (code.han_den && code.han_den < bayGio) {
      throw loi('Mã code đã hết hạn.', 'MA_HET_HAN', 400);
    }
    if (code.da_dung >= code.tong_luot) {
      throw loi('Mã code đã hết lượt sử dụng.', 'MA_HET_LUOT', 400);
    }

    const nc = hNguoiChoi.timTheoId(telegramId);
    const capNhat = {
      dau: nc.dau + code.dau,
      tien_xanh: nc.tien_xanh + code.tien_xanh,
      vnd_noi_bo: nc.vnd_noi_bo + code.vnd,
      ve: nc.ve + code.ve,
      manh: nc.manh + code.manh
    };
    hNguoiChoi.capNhat(telegramId, capNhat);
    hGiftcode.ghiSuDung(telegramId, ma, db);
    hGiftcode.tangLuotDung(ma, db);
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'giftcode',
      moTa: 'Đổi mã ' + ma,
      dauThayDoi: code.dau,
      tienXanhThayDoi: code.tien_xanh,
      vndThayDoi: code.vnd,
      soDuDau: capNhat.dau,
      thamChieu: ma
    }, db);

    return {
      dau: code.dau,
      tienXanh: code.tien_xanh,
      vnd: code.vnd,
      ve: code.ve,
      manh: code.manh,
      moTa: code.mo_ta || 'Nhận quà tặng thành công.'
    };
  })();

module.exports = { doiMa };
