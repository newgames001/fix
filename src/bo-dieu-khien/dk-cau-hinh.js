// Controller cấu hình công khai cho frontend
const vuCauHinh = require('../dich-vu/vu-cau-hinh');
const { traThanhCong } = require('./dung-chung');

const congKhai = (req, res) => {
  traThanhCong(res, vuCauHinh.congKhai());
};

module.exports = { congKhai };
