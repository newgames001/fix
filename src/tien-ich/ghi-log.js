// Ghi log phân cấp; log nhạy cảm không ghi số tài khoản hay token
const thoiDiem = () => new Date().toISOString();

const logInfo = (noiDung) => console.log(`[${thoiDiem()}] [INFO]`, noiDung);
const logWarn = (noiDung) => console.warn(`[${thoiDiem()}] [WARN]`, noiDung);
const logError = (noiDung, loi) => console.error(`[${thoiDiem()}] [ERROR]`, noiDung, loi && loi.message ? loi.message : loi);

module.exports = { logInfo, logWarn, logError };
