// Kiểm tra thành viên kênh/nhóm qua Telegram API server-to-server
const { layBot } = require('./khoi-tao-bot');

const kiemThanhVien = async (kenhId, telegramId) => {
  const bot = layBot();
  if (!bot || !kenhId) return false;
  try {
    const thanhVien = await bot.telegram.getChatMember(kenhId, telegramId);
    return ['member', 'administrator', 'creator'].includes(thanhVien.status);
  } catch {
    return false;
  }
};

module.exports = { kiemThanhVien };
