// Dữ liệu khởi tạo: cấu hình mặc định và danh sách nhiệm vụ mẫu
const db = require('../src/cau-hinh/ket-noi-db');
const envConfig = require('../src/cau-hinh/nap-moi-truong');

const now = Math.floor(Date.now() / 1000);

const cauHinhMacDinh = [
  ['ty_gia_dau_vao_vnd', '1000', '1.000 Gói thành phẩm quy đổi được 1 VND nội bộ; số dư cũ được giữ nguyên'],
  ['rut_toi_thieu', '0', 'Mức rút tối thiểu; 0 nghĩa chưa giới hạn'],
  ['rut_toi_da', '0', 'Mức rút tối đa mỗi đơn; 0 nghĩa chưa giới hạn'],
  ['cooldown_quang_cao', '899', 'Số giây giữa hai lượt xem quảng cáo'],
  ['spin12_bat', envConfig.coSpin12 ? '1' : '0', 'Công tắc Spin 12 Con giáp: 0 tắt, 1 bật'],
  ['rut_tien_bat', envConfig.coRutTien ? '1' : '0', 'Công tắc rút tiền: 0 tắt, 1 bật']
];

const nhiemVuMau = [
  ['t1', 'Prime Capital', 'Tham gia nhóm nhiệm vụ chính thức', '', 1000, 'chinh_thuc', 1],
  ['t2', 'Hội Kiếm Tiền', 'Tham gia nhóm nhiệm vụ chính thức', '', 1000, 'chinh_thuc', 2],
  ['t3', 'Săn kèo 2025', 'Tham gia nhóm nhiệm vụ chính thức', '', 1000, 'chinh_thuc', 3],
  ['t4', 'Đầu Cơ Kiếm Lời', 'Tham gia nhóm còn lại sau khi hoàn tất nhiệm vụ đầu', '', 1000, 'chinh_thuc', 4],
  ['t5', 'TK88 Kênh Sự Kiện', 'Theo kênh sự kiện để nhận thưởng', '', 1000, 'chinh_thuc', 5],
  ['t6', 'Game Ngon', 'Tham gia kênh giới thiệu game', '', 1000, 'chinh_thuc', 6],
  ['p1', 'Kênh Quảng Cáo', 'Nhiệm vụ đối tác kênh quảng cáo', '', 1000, 'doi_tac', 1],
  ['p2', 'Kiếm Tiền Miễn Phí', 'Nhiệm vụ đối tác kênh kiếm tiền', '', 1000, 'doi_tac', 2],
  ['p3', 'Kho Nhạc', 'Nhiệm vụ đối tác kênh chia sẻ nhạc', '', 1000, 'doi_tac', 3]
];

function seed() {
  const chenCauHinh = db.prepare(
    'INSERT OR IGNORE INTO cau_hinh_he_thong (khoa, gia_tri, mo_ta) VALUES (?, ?, ?)'
  );
  for (const [khoa, giaTri, moTa] of cauHinhMacDinh) chenCauHinh.run(khoa, giaTri, moTa);

  const chenNhiemVu = db.prepare(
    `INSERT OR IGNORE INTO nhiem_vu (id, ten, mo_ta, kenh_url, phan_thuong_dau, nhom, kich_hoat, thu_tu)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
  );
  for (const [id, ten, moTa, kenhUrl, thuong, nhom, thuTu] of nhiemVuMau) {
    chenNhiemVu.run(id, ten, moTa, kenhUrl, thuong, nhom, thuTu);
  }
  console.log('[Seed] Đã nạp cấu hình mặc định và nhiệm vụ mẫu.');
}

if (require.main === module) {
  seed();
}

module.exports = { seed, now };
