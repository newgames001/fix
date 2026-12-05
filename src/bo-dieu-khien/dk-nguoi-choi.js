// Controller hồ sơ người chơi và kho đồ cơ bản
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const vuKhaiThac = require('../dich-vu/vu-khai-thac');
const { traThanhCong } = require('./dung-chung');

const layHoSo = (req, res) => {
  const telegramId = req.nguoiChoi.telegramId;
  const hoSo = hNguoiChoi.timTheoId(telegramId);
  const trangThaiKhaiThac = vuKhaiThac.layTrangThai(telegramId);
  traThanhCong(res, { hoSo, trangThaiKhaiThac });
};

const layKhoDo = (req, res) => {
  const nc = hNguoiChoi.timTheoId(req.nguoiChoi.telegramId);
  const items = [
    { loai: 've', ten: 'Vé Quay May Mắn', moTa: 'Dùng để tham gia Vòng Quay nhận thưởng lớn.', soLuong: nc.ve },
    { loai: 'manh', ten: 'Mảnh Vé Quay', moTa: 'Thu thập đủ 10 mảnh để ghép thành 1 Vé Quay.', soLuong: nc.manh },
    { loai: 'hop', ten: 'Hộp Bí Ẩn', moTa: 'Nhận ngẫu nhiên thành phẩm (g) hoặc Điểm Thợ khi mở.', soLuong: nc.hop_bi_an }
  ].filter((i) => i.soLuong > 0);
  traThanhCong(res, { items });
};

module.exports = { layHoSo, layKhoDo };
