// Controller bảng xếp hạng
const vuXepHang = require('../dich-vu/vu-xep-hang');
const { traThanhCong } = require('./dung-chung');

const bangXepHang = (req, res) => {
  traThanhCong(res, { bang: vuXepHang.bangXepHang(req.params.loai) });
};

module.exports = { bangXepHang };
