// Kiểm tra cấu trúc tệp bắt buộc và cú pháp toàn bộ mã JavaScript trước khi chạy thật
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const goc = path.join(__dirname, '..');

const TEP_BAT_BUOC = [
  'package.json',
  '.env.example',
  'src/server.js',
  'src/app.js',
  'src/cau-hinh/nap-moi-truong.js',
  'src/cau-hinh/ket-noi-db.js',
  'src/cau-hinh/hang-so-game.js',
  'src/cau-hinh/tinh-nang.js',
  'src/middleware/xac-thuc-telegram.js',
  'src/middleware/phan-quyen-admin.js',
  'src/middleware/kiem-tra-tinh-nang.js',
  'src/middleware/gioi-han-request.js',
  'src/middleware/kiem-tra-du-lieu.js',
  'src/middleware/xu-ly-loi.js',
  'src/duong-dan/index.js',
  'src/duong-dan/api-xac-thuc.js',
  'src/duong-dan/api-cau-hinh.js',
  'src/duong-dan/api-nguoi-choi.js',
  'src/duong-dan/api-game.js',
  'src/dich-vu/vu-spin-12-con-giap.js',
  'src/bo-dieu-khien/dk-spin-12-con-giap.js',
  'src/mo-hinh/h-spin-12.js',
  'public/js/man-spin-12-con-giap.js',
  'src/duong-dan/api-tai-chinh.js',
  'src/duong-dan/api-quan-tri.js',
  'database/schema.sql',
  'database/seed-du-lieu.js',
  'public/index.html',
  'public/css/style.css',
  'public/js/san-pham.js',
  'public/js/goi-api.js',
  'public/admin/index.html',
  'public/admin/js/trang-quan-tri.js'
];

const thuMucQuet = ['src', 'public', 'database', 'scripts'];

const duyetFileJs = (thuMuc, danhSach = []) => {
  for (const ten of fs.readdirSync(thuMuc)) {
    const duongDan = path.join(thuMuc, ten);
    const thongTin = fs.statSync(duongDan);
    if (thongTin.isDirectory()) duyetFileJs(duongDan, danhSach);
    else if (ten.endsWith('.js')) danhSach.push(duongDan);
  }
  return danhSach;
};

const thieu = TEP_BAT_BUOC.filter((tep) => !fs.existsSync(path.join(goc, tep)));

const loiCauHinh = [];
if (thieu.length) {
  loiCauHinh.push('Thiếu tệp bắt buộc:\n  - ' + thieu.join('\n  - '));
}

const loiCauTruc = [];
for (const thuMucGoc of thuMucQuet) {
  const duongDanThuMuc = path.join(goc, thuMucGoc);
  if (!fs.existsSync(duongDanThuMuc)) continue;
  for (const tepJs of duyetFileJs(duongDanThuMuc)) {
    try {
      // public/js dùng ES Module (import/export), còn lại là CommonJS (require)
      const laEsm = tepJs.includes(`${path.sep}public${path.sep}`);
      const lenh = laEsm
        ? `node --input-type=module --check < "${tepJs}"`
        : `node --check "${tepJs}"`;
      execSync(lenh, { stdio: 'pipe' });
    } catch (loi) {
      loiCauTruc.push(`${path.relative(goc, tepJs)}: ${String(loi.stderr || loi.message).trim()}`);
    }
  }
}

if (loiCauHinh.length || loiCauTruc.length) {
  console.error('KIỂM THẤT BẠI:');
  if (loiCauHinh.length) console.error(loiCauHinh.join('\n'));
  if (loiCauTruc.length) console.error('Lỗi cú pháp JS:\n' + loiCauTruc.join('\n'));
  process.exit(1);
}

console.log('Kiểm tra cấu trúc thành công: đủ tệp bắt buộc, mọi tệp JS hợp lệ cú pháp.');
