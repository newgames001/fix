// Thưởng xem quảng cáo: chống trùng impression, cooldown phía server
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hQuangCao = require('../mo-hinh/h-luot-quang-cao');
const giaoDich = require('./vu-giao-dich');
const hangSo = require('../cau-hinh/hang-so-game');
const hCauHinh = require('../mo-hinh/h-cau-hinh');
const { nowSec } = require('../tien-ich/dinh-dang');
const layCooldown = () => Math.max(0, hCauHinh.soNguyen('cooldown_quang_cao', hangSo.cooldownQuangCaoSec));
const { loi } = require('../tien-ich/loi-nghiep-vu');

const nhanThuong = (telegramId, impressionId) => {
  if (!impressionId) throw loi('Thiếu mã lượt xem quảng cáo.', 'THIEU_IMPRESSION', 400);
  const nc = hNguoiChoi.timTheoId(telegramId);
  const bayGio = nowSec();

  if (nc.thoi_diem_ad_cuoi && bayGio - nc.thoi_diem_ad_cuoi < layCooldown()) {
    const conLai = layCooldown() - (bayGio - nc.thoi_diem_ad_cuoi);
    throw loi(`Vui lòng chờ ${Math.ceil(conLai)} giây trước khi xem tiếp.`, 'DANG_COOLDOWN', 429);
  }
  if (hQuangCao.daXemImpression(impressionId)) {
    throw loi('Lượt xem này đã được ghi nhận.', 'TRUNG_IMPRESSION', 409);
  }

  db.transaction(() => {
    hQuangCao.them({
      telegramId,
      impressionId,
      dauThuong: hangSo.thuongQuangCaoDau,
      manhThuong: hangSo.thuongQuangCaoManh
    });
    hNguoiChoi.capNhat(telegramId, {
      dau: nc.dau + hangSo.thuongQuangCaoDau,
      manh: nc.manh + hangSo.thuongQuangCaoManh,
      thoi_diem_ad_cuoi: bayGio
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'quang_cao',
      moTa: 'Thưởng xem quảng cáo',
      dauThayDoi: hangSo.thuongQuangCaoDau,
      soDuDau: nc.dau + hangSo.thuongQuangCaoDau,
      thamChieu: impressionId
    }, db);
    giaoDich.nangCapTheoExp(telegramId);
  })();

  return {
    cooldownConLai: layCooldown(),
    thuongDau: hangSo.thuongQuangCaoDau,
    thuongManh: hangSo.thuongQuangCaoManh
  };
};

const trangThaiCooldown = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  const bayGio = nowSec();
  const conLai = nc.thoi_diem_ad_cuoi
    ? Math.max(0, layCooldown() - (bayGio - nc.thoi_diem_ad_cuoi))
    : 0;
  return { cooldownConLai: conLai };
};

module.exports = { nhanThuong, trangThaiCooldown };
