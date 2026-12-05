const router = require('express').Router();
const { xacThuc } = require('../middleware/xac-thuc-telegram');
const ctrl = require('../bo-dieu-khien/dk-nguoi-choi');

router.use(xacThuc);
router.get('/ho-so', ctrl.layHoSo);
router.get('/kho-do', ctrl.layKhoDo);

module.exports = router;
