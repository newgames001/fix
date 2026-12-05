const router = require('express').Router();
const { z } = require('zod');
const { xacThuc } = require('../middleware/xac-thuc-telegram');
const { kiemTraTinhNang } = require('../middleware/kiem-tra-tinh-nang');
const { kiemTraDuLieu } = require('../middleware/kiem-tra-du-lieu');
const { gioiHanGiftcode, gioiHanCuocSpin, gioiHanQuangCao } = require('../middleware/gioi-han-request');

const ctrlKhai = require('../bo-dieu-khien/dk-khai-thac');
const ctrlNang = require('../bo-dieu-khien/dk-nang-cap');
const ctrlCode = require('../bo-dieu-khien/dk-giftcode');
const ctrlAd = require('../bo-dieu-khien/dk-quang-cao');
const ctrlSpin = require('../bo-dieu-khien/dk-spin-12-con-giap');
const ctrlNhiemVu = require('../bo-dieu-khien/dk-nhiem-vu');
const ctrlBan = require('../bo-dieu-khien/dk-ban-be');
const ctrlHang = require('../bo-dieu-khien/dk-xep-hang');

router.use(xacThuc);

// Gia công (giữ nguyên đường dẫn kỹ thuật /khai-thac để tương thích phiên bản cũ)
router.get('/khai-thac/trang-thai', ctrlKhai.trangThai);
router.post('/khai-thac/bat-dau', ctrlKhai.batDau);
router.post('/khai-thac/thu-hoach', ctrlKhai.thuHoach);

// Nâng cấp
router.get('/nang-cap/thong-so', ctrlNang.thongSo);
router.post('/nang-cap/may-dao', ctrlNang.nangMayDao);
router.post('/nang-cap/kho', ctrlNang.nangKho);

// Giftcode
router.post(
  '/giftcode/doi',
  gioiHanGiftcode,
  kiemTraDuLieu(z.object({ ma: z.string().min(1).max(64) })),
  ctrlCode.doiMa
);

// Quảng cáo
router.post(
  '/quang-cao/nhan-thuong',
  gioiHanQuangCao,
  kiemTraDuLieu(z.object({ impressionId: z.string().min(1).max(128) })),
  ctrlAd.nhanThuong
);
router.get('/quang-cao/cooldown', ctrlAd.trangThaiCooldown);

// Spin 12 Con giáp (thay Vòng quay may mắn; mặc định tắt qua công tắc FEATURE_SPIN_12)
router.get('/spin-12-con-giap/trang-thai', kiemTraTinhNang('spin12'), ctrlSpin.trangThai);
router.post(
  '/spin-12-con-giap/dat-cuoc',
  kiemTraTinhNang('spin12'),
  gioiHanCuocSpin,
  kiemTraDuLieu(z.object({ cua: z.number().int().min(0).max(11), soTien: z.number().int().positive() })),
  ctrlSpin.datCuoc
);
router.post('/spin-12-con-giap/xoa-cuoc', kiemTraTinhNang('spin12'), gioiHanCuocSpin, ctrlSpin.xoaCuoc);
router.post('/spin-12-con-giap/cuoc-lai', kiemTraTinhNang('spin12'), gioiHanCuocSpin, ctrlSpin.cuocLai);
router.get('/spin-12-con-giap/lich-su', kiemTraTinhNang('spin12'), ctrlSpin.lichSu);

// Nhiệm vụ, bạn bè, xếp hạng
router.get('/nhiem-vu/danh-sach', ctrlNhiemVu.danhSach);
router.post(
  '/nhiem-vu/kiem-tra',
  kiemTraDuLieu(z.object({ nhiemVuId: z.string().min(1).max(32) })),
  ctrlNhiemVu.kiemTra
);
router.get('/ban-be/thong-ke', ctrlBan.thongKe);
router.get('/xep-hang/:loai', ctrlHang.bangXepHang);

module.exports = router;
