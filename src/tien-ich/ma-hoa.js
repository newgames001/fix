// Mã hóa đối tượng nhạy cảm (thông tin ngân hàng) bằng AES-256-GCM
const crypto = require('crypto');
const cauHinh = require('../cau-hinh/nap-moi-truong');

const thuatToan = 'aes-256-gcm';

const layKhoa = () => {
  const nguon = cauHinh.khoaMaHoa || 'khoa-tam-phat-trien-cafesuagc-chi-dung-local';
  return crypto.createHash('sha256').update(nguon).digest();
};

// Mã hóa chuỗi thường, trả về dạng iv:tag:ciphertext (base64)
function maChuoi(plain) {
  if (plain === null || plain === undefined || plain === '') return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(thuatToan, layKhoa(), iv);
  const duLieuMaHoa = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString('base64'), tag.toString('base64'), duLieuMaHoa.toString('base64')].join(':');
}

function giaiChuoi(blob) {
  if (!blob) return '';
  const parts = String(blob).split(':');
  if (parts.length !== 3) return '';
  try {
    const iv = Buffer.from(parts[0], 'base64');
    const tag = Buffer.from(parts[1], 'base64');
    const duLieu = Buffer.from(parts[2], 'base64');
    const decipher = crypto.createDecipheriv(thuatToan, layKhoa(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(duLieu), decipher.final()]).toString('utf8');
  } catch (loi) {
    return '';
  }
}

// Chỉ hiển thị 4 số cuối của tài khoản khi trả về client
function cheSoTaiKhoan(soTaiKhoan) {
  if (!soTaiKhoan) return '';
  const s = String(soTaiKhoan).trim();
  if (s.length <= 4) return '****';
  return '****' + s.slice(-4);
}

module.exports = { maChuoi, giaiChuoi, cheSoTaiKhoan };
