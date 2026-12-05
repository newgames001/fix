// Sinh mã ngẫu nhiên: mã giới thiệu, mã đơn rút, khóa chống gửi trùng, giftcode
const crypto = require('crypto');

const genMaGioiThieu = () => crypto.randomBytes(4).toString('hex').toUpperCase();

const genMaDonRut = () => 'DR' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();

const genIdIdempotency = () => crypto.randomBytes(16).toString('hex');

const genMaGiftcode = (tienTo = 'CFSGC') =>
  tienTo + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();

module.exports = { genMaGioiThieu, genMaDonRut, genIdIdempotency, genMaGiftcode };
