// Nạp biến môi trường và kiểm tra cơ bản trước khi khởi động máy chủ
require('dotenv').config();

const napMoiTruong = () => {
  const env = process.env;
  const cauHinh = {
    noiDo: env.NODE_ENV || 'development',
    cong: parseInt(env.PORT || '3000', 10),
    botToken: env.BOT_TOKEN || '',
    spin12ManagerUid: (env.SPIN12_MANAGER_UID || '').trim(),
    spin12ManagerApiKey: (env.SPIN12_MANAGER_API_KEY || '').trim(),
    tenBot: (env.BOT_USERNAME || '').replace(/^@/, ''),
    urlWebApp: env.WEBAPP_URL || '',
    jwtBiMat: env.JWT_SECRET || '',
    khoaMaHoa: env.ENCRYPTION_KEY || '',
    // Mã bí mật mở trang quản trị: nhập tại ô GiftCode trong tab Nhiệm vụ
    adminMaBiMat: (env.ADMIN_MA_BI_MAT || '').trim(),
    nguonCors: (env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean),
    // FEATURE_SPIN_12 là biến mới; vẫn đọc FEATURE_VONG_QUAY cũ nếu bạn chưa đổi tên trên Render
    coSpin12: String(env.FEATURE_SPIN_12 ?? env.FEATURE_VONG_QUAY ?? 'false').toLowerCase() === 'true',
    coRutTien: (env.FEATURE_RUT_TIEN || 'true').toLowerCase() === 'true'
  };

  if (cauHinh.noiDo === 'production') {
    if (!cauHinh.jwtBiMat) throw new Error('Production: thiếu JWT_SECRET trong .env');
    if (!cauHinh.khoaMaHoa) throw new Error('Production: thiếu ENCRYPTION_KEY trong .env');
    if (!cauHinh.botToken) throw new Error('Production: thiếu BOT_TOKEN trong .env');
    if (!cauHinh.adminMaBiMat) throw new Error('Production: thiếu ADMIN_MA_BI_MAT trong .env');
  } else {
    if (!cauHinh.jwtBiMat) console.warn('[Cảnh báo] Thiếu JWT_SECRET: dùng khóa tạm cho môi trường phát triển, không chạy production.');
    if (!cauHinh.khoaMaHoa) console.warn('[Cảnh báo] Thiếu ENCRYPTION_KEY: dùng khóa tạm cho môi trường phát triển.');
    if (!cauHinh.botToken) console.warn('[Cảnh báo] Thiếu BOT_TOKEN: bot Telegram tắt, chế độ đăng nhập phát triển được bật.');
    if (!cauHinh.adminMaBiMat) console.warn('[Cảnh báo] Thiếu ADMIN_MA_BI_MAT: chưa thể mở trang quản trị từ ô GiftCode.');
  }

  return cauHinh;
};

module.exports = napMoiTruong();
