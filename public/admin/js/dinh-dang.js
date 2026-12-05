// Đơn vị thành phẩm thống nhất trong trang quản trị: Gói.
export const dinhDangKhoiLuong = (giaTri, tuyChon = {}) => {
  const so = Number(giaTri || 0);
  const cs = tuyChon.soThapPhan ?? 0;
  const daLamTron = Math.round(so * 10 ** cs) / 10 ** cs;
  return `${daLamTron.toLocaleString('en-US', { maximumFractionDigits: cs })} Gói`;
};
