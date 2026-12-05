// Nhiệm vụ chiến dịch: danh sách theo nhóm, ghi nhận hoàn thành và thưởng thành phẩm (g) phía server
const db = require('../cau-hinh/ket-noi-db');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hNhiemVu = require('../mo-hinh/h-nhiem-vu');
const giaoDich = require('./vu-giao-dich');
const { loi } = require('../tien-ich/loi-nghiep-vu');

// Kiểm tra thành viên kênh qua bot; khi chưa cấu hình kênh cho nhiệm vụ thì không chặn
const kiemTraThanhVienKenh = async (nhiemVu, telegramId) => {
  if (!nhiemVu.kenh_url) return true;
  const botModule = require('../bot-telegram/khoi-tao-bot');
  const bot = botModule.layBot();
  if (!bot) return true;
  // Khi có kenh_id trong cấu hình, gọi bot.telegram.getChatMember(kenhId, telegramId) tại đây.
  return true;
};

const danhSach = (telegramId) => {
  const daHoanThanh = hNhiemVu.tapHoanThanh(telegramId);
  const chinhThuc = hNhiemVu.danhSach('chinh_thuc').map((t) => ({ ...t, done: daHoanThanh.has(t.id) }));
  const doiTac = hNhiemVu.danhSach('doi_tac').map((t) => ({ ...t, done: daHoanThanh.has(t.id) }));
  return { chinhThuc, doiTac };
};

const kiemTra = async (telegramId, nhiemVuId) => {
  const nv = hNhiemVu.layTheoId(nhiemVuId);
  if (!nv || !nv.kich_hoat) throw loi('Nhiệm vụ không tồn tại hoặc đã tắt.', 'NHIEM_VU_KHONG_TON_TAI', 404);
  if (hNhiemVu.daHoanThanh(telegramId, nhiemVuId)) {
    throw loi('Nhiệm vụ này đã hoàn thành.', 'NHIEM_VU_DONE', 400);
  }

  const daThamGia = await kiemTraThanhVienKenh(nv, telegramId);
  if (!daThamGia) throw loi('Chưa xác minh được việc tham gia kênh/nhóm.', 'CHUA_THAM_GIA', 400);

  return db.transaction(() => {
    const nc = hNguoiChoi.timTheoId(telegramId);
    hNhiemVu.ghiHoanThanh(telegramId, nhiemVuId, db);
    hNguoiChoi.capNhat(telegramId, { dau: nc.dau + nv.phan_thuong_dau });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'nhiem_vu',
      moTa: 'Hoàn thành: ' + nv.ten,
      dauThayDoi: nv.phan_thuong_dau,
      soDuDau: nc.dau + nv.phan_thuong_dau,
      thamChieu: nhiemVuId
    }, db);
    giaoDich.nangCapTheoExp(telegramId);
    return { thuongDau: nv.phan_thuong_dau };
  })();
};

module.exports = { danhSach, kiemTra };
