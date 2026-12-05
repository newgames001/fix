// Gắn toàn bộ route tiền tố /api
const router = require('express').Router();

router.use('/xac-thuc', require('./api-xac-thuc'));
router.use('/cau-hinh', require('./api-cau-hinh'));
router.use('/nguoi-choi', require('./api-nguoi-choi'));
router.use('/game', require('./api-game'));
router.use('/tai-chinh', require('./api-tai-chinh'));
router.use('/quan-tri', require('./api-quan-tri'));

module.exports = router;
