// Controller thống kê mời bạn bè
const vuGioiThieu = require('../dich-vu/vu-gioi-thieu');
const { traThanhCong } = require('./dung-chung');

const thongKe = (req, res) => {
  traThanhCong(res, vuGioiThieu.thongKe(req.nguoiChoi.telegramId));
};

module.exports = { thongKe };
