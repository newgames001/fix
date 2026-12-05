// Phản hồi JSON thống nhất cho toàn bộ controller
const traThanhCong = (res, duLieu, thongBao) =>
  res.json({ thanhCong: true, duLieu, thongBao: thongBao || null });

const traLoi = (res, loi) => {
  const trangThai = loi.status || 400;
  res.status(trangThai).json({
    thanhCong: false,
    maLoi: loi.maLoi || 'LOI_NGHIEP_VU',
    thongBao: loi.message || 'Có lỗi xảy ra, vui lòng thử lại.'
  });
};

module.exports = { traThanhCong, traLoi };
