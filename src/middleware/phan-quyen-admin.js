// Kiểm tra quyền quản trị cho các route nội bộ
const phanQuyenAdmin = (req, res, next) => {
  if (req.nguoiChoi && req.nguoiChoi.vaiTro === 'admin') return next();
  return res.status(403).json({
    thanhCong: false,
    maLoi: 'KHONG_CO_QUYEN',
    thongBao: 'Yêu cầu quyền quản trị viên.'
  });
};

module.exports = { phanQuyenAdmin };
