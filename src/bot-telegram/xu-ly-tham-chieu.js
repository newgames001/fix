// Xử lý mã giới thiệu trong payload lệnh /start <ma>
const layMaTuPayload = (payload) => String(payload || '').trim().toUpperCase();

module.exports = { layMaTuPayload };
