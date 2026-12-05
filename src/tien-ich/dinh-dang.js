// Tiện ích định dạng số và thời gian dùng chung
const nowSec = () => Math.floor(Date.now() / 1000);

const lamTronDau = (giaTri, soChuSo = 3) => {
  const heSo = 10 ** soChuSo;
  return Math.round(giaTri * heSo) / heSo;
};

const dinhDangSo = (giaTri) => Number(giaTri || 0).toLocaleString('en-US');

// Đơn vị hiển thị thống nhất: Gói. Giá trị trong database giữ nguyên để bảo toàn số dư cũ.
const dinhDangKhoiLuong = (giaTri, tuyChon = {}) => {
  const so = Number(giaTri || 0);
  const cs = tuyChon.soThapPhan ?? 0;
  const daLamTron = Math.round(so * 10 ** cs) / 10 ** cs;
  return `${daLamTron.toLocaleString('en-US', { maximumFractionDigits: cs })} Gói`;
};

const formatHMS = (tongGiay) => {
  const giay = Math.max(0, Math.ceil(tongGiay));
  const h = String(Math.floor(giay / 3600)).padStart(2, '0');
  const m = String(Math.floor((giay % 3600) / 60)).padStart(2, '0');
  const s = String(giay % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

module.exports = { nowSec, lamTronDau, dinhDangSo, dinhDangKhoiLuong, formatHMS };
