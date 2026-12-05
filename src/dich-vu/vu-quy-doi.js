// Quy đổi thành phẩm (g) nội bộ sang VND nội bộ theo gói cấu hình; kiểm tra số dư phía server
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const giaoDich = require('./vu-giao-dich');
const hangSo = require('../cau-hinh/hang-so-game');
const vuCauHinh = require('./vu-cau-hinh');
const { loi } = require('../tien-ich/loi-nghiep-vu');
const { dinhDangKhoiLuong } = require('../tien-ich/dinh-dang');

const quyDoi = (telegramId, chiSoGoi) =>
  db.transaction(() => {
    const goi = vuCauHinh.layGoiQuyDoi()[chiSoGoi];
    if (!goi) throw loi('Gói quy đổi không hợp lệ.', 'GOI_KHONG_HOP_LE', 400);

    const nc = hNguoiChoi.timTheoId(telegramId);
    if (nc.dau < goi.oil) throw loi('Số dư Gói không đủ để quy đổi.', 'THIEU_DAU_QUY_DOI', 400);

    hNguoiChoi.capNhat(telegramId, {
      dau: nc.dau - goi.oil,
      vnd_noi_bo: nc.vnd_noi_bo + goi.vnd
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'quy_doi',
      moTa: `Quy đổi gói ${dinhDangKhoiLuong(goi.oil, { soThapPhan: 0 })}`,
      dauThayDoi: -goi.oil,
      vndThayDoi: goi.vnd,
      soDuDau: nc.dau - goi.oil,
      thamChieu: String(chiSoGoi)
    }, db);

    return { vndMoi: nc.vnd_noi_bo + goi.vnd, dauConLai: nc.dau - goi.oil };
  })();

module.exports = { quyDoi };
