const router = require('express').Router();
const { xacThuc } = require('../middleware/xac-thuc-telegram');
const { phanQuyenAdmin } = require('../middleware/phan-quyen-admin');
const ctrl = require('../bo-dieu-khien/dk-quan-tri');

// Cổng mở quản trị công khai: mã bí mật nhập tại ô GiftCode, không cần token người chơi
router.post('/ma-bi-mat', ctrl.kiemTraMaBiMat);

router.use(xacThuc, phanQuyenAdmin);

router.get('/nguoi-choi', ctrl.danhSachNguoiChoi);
router.get('/don-rut', ctrl.danhSachDonRut);
router.post('/don-rut/xu-ly', ctrl.xuLyDon);
router.get('/giftcode', ctrl.danhSachGiftcode);
router.post('/giftcode/tao', ctrl.taoGiftcode);
router.get('/nhiem-vu', ctrl.danhSachNhiemVu);
router.post('/nhiem-vu/cap', ctrl.capNhiemVu);
router.get('/nhat-ky', ctrl.nhatKy);
router.get('/cau-hinh', ctrl.cauHinhTatCa);
router.post('/cau-hinh', ctrl.datCauHinh);
router.get('/spin12/quy', ctrl.quySpin12);
router.post('/spin12/quy/bom', ctrl.bomQuySpin12);
router.post('/spin12/trang-thai', ctrl.datTrangThaiSpin12);

module.exports = router;
