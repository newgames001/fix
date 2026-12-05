// Xác thực Telegram initData, tạo JWT và hồ sơ người chơi đầu tiên
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const cauHinh = require('../cau-hinh/nap-moi-truong');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');
const hAdmin = require('../mo-hinh/h-admin');
const giaoDich = require('./vu-giao-dich');
const hangSo = require('../cau-hinh/hang-so-game');
const { genMaGioiThieu } = require('../tien-ich/sinh-ma');
const { loi } = require('../tien-ich/loi-nghiep-vu');

// Kiểm tra chữ ký initData theo chuẩn Telegram WebApp
const verifyInitData = (initData, botToken) => {
  if (!botToken || !initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  params.delete('hash');

  const chuKiemTra = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');

  const khoaBiMat = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hmacTinh = crypto.createHmac('sha256', khoaBiMat).update(chuKiemTra).digest('hex');

  if (hmacTinh !== hash) return null;
  const nguoiRaw = params.get('user');
  if (!nguoiRaw) return null;
  try {
    return JSON.parse(nguoiRaw);
  } catch {
    return null;
  }
};

const kyToken = (payload) =>
  jwt.sign(payload, cauHinh.jwtBiMat || 'khoa-tam-phat-trien', { expiresIn: '7d' });

const thuongNguoiMoiGioi = (telegramId) => {
  const db = require('../cau-hinh/ket-noi-db');
  db.transaction(() => {
    const nc = hNguoiChoi.timTheoId(telegramId);
    hNguoiChoi.capNhat(telegramId, {
      dau: nc.dau + hangSo.thuongMoiDau,
      exp: nc.exp + hangSo.thuongMoiExp
    });
    giaoDich.ghiGiaoDich({
      telegramId,
      loai: 'gioi_thieu',
      moTa: 'Thưởng người giới thiệu',
      dauThayDoi: hangSo.thuongMoiDau,
      soDuDau: nc.dau + hangSo.thuongMoiDau
    });
    giaoDich.nangCapTheoExp(telegramId);
  })();
};

const taoHoSoVaToken = ({ telegramId, tenHienThi, maRef }) => {
  let nguoiChoi = hNguoiChoi.timTheoId(telegramId);
  let vuaMoi = false;

  if (!nguoiChoi) {
    vuaMoi = true;
    let nguoiMoiGioi = null;
    if (maRef) {
      const danhSach = hNguoiChoi.danhSach(1000);
      const nguoiGioi = danhSach.find((n) => n.ma_gioi_thieu === maRef && n.telegram_id !== telegramId);
      if (nguoiGioi) nguoiMoiGioi = nguoiGioi.telegram_id;
    }
    nguoiChoi = hNguoiChoi.taoMoi({ telegramId, tenHienThi, maGioiThieu: genMaGioiThieu(), nguoiMoiGioi });
    if (nguoiMoiGioi) thuongNguoiMoiGioi(nguoiMoiGioi);
  }

  const vaiTro = hAdmin.laAdmin(telegramId) ? 'admin' : 'nguoi_choi';
  const token = kyToken({ sub: String(telegramId), ten: tenHienThi, vaiTro });
  return { token, nguoiChoi, vuaMoi, vaiTro };
};

const dangNhapTelegram = ({ initData, maRef }) => {
  const nguoiDung = verifyInitData(initData, cauHinh.botToken);
  if (!nguoiDung) {
    if (cauHinh.noiDo !== 'production') {
      return dangNhapPhatTrien({ telegramId: 100000001, tenHienThi: 'Người chơi kiểm thử', maRef });
    }
    throw loi('Dữ liệu Telegram không hợp lệ.', 'INITDATA_KHONG_HOP_LE', 401);
  }
  return taoHoSoVaToken({
    telegramId: nguoiDung.id,
    tenHienThi: nguoiDung.first_name || 'Người chơi',
    maRef
  });
};

// Chỉ dùng khi NODE_ENV != production, phục vụ kiểm thử không cần token bot
const dangNhapPhatTrien = ({ telegramId, tenHienThi, maRef }) => {
  if (cauHinh.noiDo === 'production') {
    throw loi('Chế độ kiểm thử bị chặn ở môi trường production.', 'CHE_DO_DEV_BI_CHAN', 403);
  }
  return taoHoSoVaToken({ telegramId, tenHienThi, maRef });
};

module.exports = { dangNhapTelegram, dangNhapPhatTrien, kyToken, verifyInitData };
