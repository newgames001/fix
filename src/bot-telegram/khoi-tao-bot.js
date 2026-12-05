// Khởi tạo bot Telegraf; không bắt buộc khi chạy API thuần ở môi trường phát triển
const { Telegraf } = require('telegraf');
const cauHinh = require('../cau-hinh/nap-moi-truong');
const log = require('../tien-ich/ghi-log');
const { layMaTuPayload } = require('./xu-ly-tham-chieu');

let bot = null;
let daDangKyTat = false;

const SO_LAN_THU_TOI_DA = 12;
const CHO_CO_BAN_MS = 5000;

// 409 = đang có tiến trình khác gọi getUpdates cùng BOT_TOKEN (thường là bản cũ chưa tắt khi Render deploy)
const laLoi409 = (loi) =>
  Boolean(loi) && (loi.response?.error_code === 409 || /\b409\b/.test(String(loi.message || '')));

const taoBot = () => {
  const b = new Telegraf(cauHinh.botToken);

  b.start((ctx) => {
    const maRef = layMaTuPayload(ctx.startPayload);
    const nutMo = cauHinh.urlWebApp
      ? [[{ text: 'Mở xưởng gia công', web_app: { url: cauHinh.urlWebApp } }]]
      : [];
    ctx.reply(
      'Chào mừng đến Cafe Sửa GC — Xưởng Gia Công! Bắt đầu chu kỳ gia công 3 giờ và nâng cấp máy gia công của bạn.' +
        (maRef ? `\nMã giới thiệu: ${maRef}` : ''),
      nutMo.length ? { reply_markup: { inline_keyboard: nutMo } } : {}
    );
  });

  b.catch((loi) => log.logError('Lỗi xử lý bot Telegram', loi));
  return b;
};

const chayBot = (lanThu) => {
  bot = taoBot();

  // dropPendingUpdates: bỏ tin tồn đọng; callback thứ 2 chạy khi bot THỰC SỰ đã bắt đầu nhận tin
  bot.launch({ dropPendingUpdates: true }, () => log.logInfo('Bot Telegram đã khởi động.'))
    .catch((loi) => {
      if (laLoi409(loi) && lanThu < SO_LAN_THU_TOI_DA) {
        const choMs = Math.min(CHO_CO_BAN_MS * lanThu, 30000);
        log.logWarn(
          `Bot bị 409 (còn tiến trình khác dùng chung BOT_TOKEN). Thử lại lần ${lanThu + 1}/${SO_LAN_THU_TOI_DA} sau ${choMs / 1000}s...`
        );
        setTimeout(() => chayBot(lanThu + 1), choMs);
        return;
      }
      if (laLoi409(loi)) {
        log.logError(
          'Bot vẫn bị 409 sau nhiều lần thử: có nơi khác đang chạy cùng BOT_TOKEN (service Render cũ, Termux, máy tính...). ' +
            'Hãy tắt nơi đó hoặc đổi token bằng /revoke ở @BotFather. API và giao diện web vẫn chạy bình thường.',
          loi
        );
        return;
      }
      log.logError('Khởi động bot thất bại (kiểm tra BOT_TOKEN):', loi);
    });
};

const khoiTaoBot = () => {
  if (!cauHinh.botToken) {
    log.logInfo('BOT_TOKEN trống: bot Telegram không khởi động, API và frontend vẫn chạy bình thường.');
    return null;
  }

  chayBot(1);

  // Render gửi SIGTERM khi deploy bản mới: dừng bot sạch để bản mới không bị 409
  if (!daDangKyTat) {
    daDangKyTat = true;
    const dungBot = (tinHieu) => {
      try { bot?.stop(tinHieu); } catch { /* bot chưa chạy thì bỏ qua */ }
    };
    process.once('SIGTERM', () => dungBot('SIGTERM'));
    process.once('SIGINT', () => dungBot('SIGINT'));
  }

  return bot;
};

const layBot = () => bot;

module.exports = { khoiTaoBot, layBot };
