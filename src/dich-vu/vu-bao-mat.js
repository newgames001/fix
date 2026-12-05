// Lớp nghiệp vụ bảo mật quanh thông tin ngân hàng: mã hóa, giải mã và che khi trả về client
const { maChuoi, giaiChuoi, cheSoTaiKhoan } = require('../tien-ich/ma-hoa');

const thongTinBankChe = (dong) => {
  if (!dong) return null;
  return {
    nganHang: dong.ngan_hang,
    chuTaiKhoan: giaiChuoi(dong.ten_chu_ma_hoa),
    soTaiKhoanChe: cheSoTaiKhoan(giaiChuoi(dong.so_tk_ma_hoa))
  };
};

module.exports = { maChuoi, giaiChuoi, cheSoTaiKhoan, thongTinBankChe };
