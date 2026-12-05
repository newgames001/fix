// Thống kê giới thiệu bạn bè và tạo link mời mang mã ref
const cauHinh = require('../cau-hinh/nap-moi-truong');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hangSo = require('../cau-hinh/hang-so-game');

const thongKe = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  const danhSach = hNguoiChoi.danhSach(1000);
  const duocMoi = danhSach.filter((n) => n.nguoi_moi_gioi === telegramId);
  const linkMoi = cauHinh.tenBot && nc.ma_gioi_thieu
    ? `https://t.me/${cauHinh.tenBot}?start=${nc.ma_gioi_thieu}`
    : '';

  return {
    soMoi: duocMoi.length,
    dauThuong: duocMoi.length * hangSo.thuongMoiDau,
    expThuong: duocMoi.length * hangSo.thuongMoiExp,
    linkMoi
  };
};

module.exports = { thongKe };
