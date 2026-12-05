// Validate dữ liệu body bằng Zod trước khi vào tầng nghiệp vụ
const kiemTraDuLieu = (schema) => (req, res, next) => {
  const ketQua = schema.safeParse(req.body || {});
  if (!ketQua.success) {
    const thongBao = ketQua.error.issues.map((i) => i.message).join('; ');
    return res.status(400).json({
      thanhCong: false,
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongBao
    });
  }
  req.body = ketQua.data;
  return next();
};

module.exports = { kiemTraDuLieu };
