const router = require('express').Router();
const ctrl = require('../bo-dieu-khien/dk-cau-hinh');

router.get('/cong-khai', ctrl.congKhai);

module.exports = router;
