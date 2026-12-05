// API đọc dữ liệu Spin12 dành riêng cho Quản Lý; chỉ bật khi đã cấu hình API key.
const router = require('express').Router();
const crypto = require('crypto');
const cauHinh = require('../cau-hinh/nap-moi-truong');
const vuSpin = require('../dich-vu/vu-spin-12-con-giap');

const xacThucQuanLy = (req, res, next) => {
  const expected = cauHinh.spin12ManagerApiKey;
  if (!expected) {
    return res.status(503).json({ thanhCong: false, maLoi: 'API_QUAN_LY_CHUA_BAT', thongBao: 'Chưa cấu hình SPIN12_MANAGER_API_KEY.' });
  }
  const actual = String(req.get('X-API-Key') || '');
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ thanhCong: false, maLoi: 'API_KEY_KHONG_HOP_LE', thongBao: 'API key Quản Lý không hợp lệ.' });
  }
  return next();
};

const gioHHMM = (timestamp) => new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
}).format(new Date(Number(timestamp) * 1000));

router.get('/snapshot', xacThucQuanLy, (req, res) => {
  try {
    const d = vuSpin.duLieuQuanLy();
    const truoc = d.phienTruoc && d.phienTruoc.daTatToan ? d.phienTruoc : null;
    return res.json({
      thanhCong: true,
      duLieu: {
        phien: d.phien,
        gioPhienTruoc: truoc ? gioHHMM(truoc.gio) : null,
        ketQuaPhienTruoc: truoc ? truoc.ketQua : null,
        cuocPhienTruoc: truoc ? truoc.soCuaCoCuoc : null,
        cuocHienTai: d.cuocHienTai.map((tong, id) => ({ id, TT: tong })),
        quyHienTai: d.quyHienTai,
        quyBanDau: d.quyBanDau,
        giaiDoan: d.giaiDoan,
        conGiay: d.conGiay
      }
    });
  } catch (error) {
    return res.status(503).json({
      thanhCong: false,
      maLoi: 'KHONG_LAY_DUOC_SNAPSHOT_SPIN12',
      thongBao: 'Không truy xuất được đầy đủ dữ liệu Spin12. Kiểm tra database và Render Logs.'
    });
  }
});

module.exports = router;
