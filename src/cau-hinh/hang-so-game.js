// Hằng số nghiệp vụ game giữ nguyên theo bản demo được Chủ nhân duyệt.
// Toàn bộ số liệu khối lượng lưu trữ tính bằng đơn vị nội bộ; lớp hiển thị thống nhất là Gói
// (giá trị lưu trữ cũ được giữ nguyên để không làm thay đổi số dư người chơi).
const hangSoGame = {
  // Chu kỳ gia công: 3 giờ tính bằng giây
  soGiaChuKy: 3 * 3600,

  // Máy gia công (tốc độ lưu bằng đơn vị nội bộ/giờ; hiển thị Gói/giờ)
  tocDoKhoiDau: 25,          // Gói/giờ ban đầu
  giaMayDao: 1000,           // Điểm Thợ mỗi lần nâng máy gia công
  buocTangTocDo: 12,         // Tốc độ cộng thêm mỗi cấp máy gia công

  // Kho thành phẩm (dung tích lưu bằng đơn vị nội bộ)
  sucChuaKhoiDau: 600,
  giaKhoDauTien: 25000,      // g, nâng từ Lv.1 lên mục tiêu đầu tiên
  khoMucTieuDauTien: 6000,
  buocThemSucChua: 1500,     // Mỗi cấp sau cộng thêm sức chứa
  buocGiaKho: 500,           // Giá kho tăng thêm mỗi cấp

  // Quy đổi thành phẩm (Gói) nội bộ sang VND nội bộ: 1.000 Gói = 1₫, không phí sàn
  tyGiaDauSangVnd: 1000,
  goiQuyDoi: [
    { oil: 100000, vnd: 100 },
    { oil: 500000, vnd: 500 },
    { oil: 1000000, vnd: 1000 },
    { oil: 2000000, vnd: 2000 }
  ],

  // Mệnh giá rút VCB (thủ công)
  menhGiaRut: [10000, 20000, 50000, 100000],

  // Quảng cáo xem thưởng (thành phẩm g)
  thuongQuangCaoDau: 2000,
  thuongQuangCaoManh: 2,
  cooldownQuangCaoSec: 899,

  // Spin 12 Con giáp (thay cho Vòng quay may mắn; mặc định tắt theo công tắc FEATURE_SPIN_12)
  // Mọi người chơi cùng một phiên chạy theo đồng hồ máy chủ. Tiền cược/thưởng tính bằng Gói như các tài nguyên khác.
  spin12: {
    // Mốc tính số phiên: 00:00 ngày 01/12/2026 giờ Việt Nam (= 17:00 ngày 30/11/2026 UTC)
    moc: Date.UTC(2026, 10, 30, 17, 0, 0),
    giayCuoc: 45,              // Chờ cược
    giayKhoa: 5,               // Khóa cược
    giayQuay: 9,               // Quay 3 cầu, mỗi cầu 3 giây
    giayKetQua: 3,             // Hiện kết quả rồi sang phiên mới
    heSoThuong: 1.95,          // 11 con thường: 1 ăn 1.95 cho mỗi cầu trúng
    heSoRong: 30,              // Rồng: 1 ăn x30 cho mỗi cầu trúng
    // Xác suất mỗi cầu = trọng số / tổng trọng số. Mặc định: 11 con thường 200 mỗi con, Rồng 11 (khoảng 0,5% mỗi cầu).
    // Chỉ số hoàn vốn (RTP) một cửa = 3 cầu x xác suất x hệ số; xem HDSD để chỉnh.
    trongSoThuong: 200,
    trongSoRong: 11,
    mucCuoc: [1000, 5000, 10000, 50000, 100000, 200000, 300000, 500000], // 8 mệnh giá chip (Gói)
    cuocToiDaMoiCua: 1000000, // Tối đa 1.000.000 Gói mỗi ô/người chơi/phiên
    cuocToiDaRong: 1000000,   // Cửa Rồng dùng cùng hạn mức 1.000.000 Gói
    soPhienLichSu: 50,
    soPhienGiuLai: 1000,       // Số phiên cũ giữ trong DB trước khi dọn
    conGiap: [
      { id: 0, ten: 'Tý', bieuTuong: '🐭' },
      { id: 1, ten: 'Sửu', bieuTuong: '🐮' },
      { id: 2, ten: 'Dần', bieuTuong: '🐯' },
      { id: 3, ten: 'Mão', bieuTuong: '🐱' },
      { id: 4, ten: 'Hợi', bieuTuong: '🐷' },
      { id: 5, ten: 'Rắn', bieuTuong: '🐍' },
      { id: 6, ten: 'Ngọ', bieuTuong: '🐴' },
      { id: 7, ten: 'Mùi', bieuTuong: '🐐' },
      { id: 8, ten: 'Thân', bieuTuong: '🐵' },
      { id: 9, ten: 'Dậu', bieuTuong: '🐔' },
      { id: 10, ten: 'Tuất', bieuTuong: '🐶' },
      { id: 11, ten: 'Rồng', bieuTuong: '🐲' }
    ]
  },

  // Giới thiệu bạn bè
  thuongMoiDau: 2000,
  thuongMoiExp: 1,

  // Kinh nghiệm thăng cấp
  expToiDaCap1: 500
};

module.exports = hangSoGame;
