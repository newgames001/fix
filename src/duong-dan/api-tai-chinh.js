const router = require('express').Router();
const { z } = require('zod');
const { xacThuc } = require('../middleware/xac-thuc-telegram');
const { kiemTraTinhNang } = require('../middleware/kiem-tra-tinh-nang');
const { kiemTraDuLieu } = require('../middleware/kiem-tra-du-lieu');
const { gioiHanRutTien } = require('../middleware/gioi-han-request');
const ctrl = require('../bo-dieu-khien/dk-tai-chinh');

router.use(xacThuc);

router.get('/tong-quan', ctrl.tongQuan);
router.post(
  '/quy-doi',
  kiemTraDuLieu(z.object({ chiSoGoi: z.number().int().min(0).max(3) })),
  ctrl.quyDoi
);
router.post(
  '/ngan-hang/lien-ket',
  kiemTraDuLieu(z.object({
    chuTaiKhoan: z.string().min(4).max(80),
    soTaiKhoan: z.string().min(6).max(32)
  })),
  ctrl.lienKetBank
);
router.get('/ngan-hang/thong-tin', ctrl.thongTinBank);
router.post(
  '/rut/tao-don',
  kiemTraTinhNang('rutTien'),
  gioiHanRutTien,
  kiemTraDuLieu(z.object({
    soTien: z.number().int().positive(),
    idIdempotency: z.string().max(64).optional()
  })),
  ctrl.taoDon
);
router.get('/rut/lich-su', ctrl.lichSu);

module.exports = router;
