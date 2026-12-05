// Công tắc tính năng: Admin có thể đóng/mở Spin12 ngay trong DB; env là trạng thái mặc định.
const cauHinh = require('./nap-moi-truong');
const db = require('./ket-noi-db');

const trangThaiTinhNang = {
  rutTien: cauHinh.coRutTien
};

const coTinhNang = (ten) => {
  if (ten === 'spin12' || ten === 'rutTien') {
    const khoa = ten === 'spin12' ? 'spin12_bat' : 'rut_tien_bat';
    const macDinh = ten === 'spin12' ? cauHinh.coSpin12 : cauHinh.coRutTien;
    const dong = db.prepare('SELECT gia_tri FROM cau_hinh_he_thong WHERE khoa = ?').get(khoa);
    return dong ? dong.gia_tri === '1' : Boolean(macDinh);
  }
  return Boolean(trangThaiTinhNang[ten]);
};

const trangThaiCongKhai = () => ({
  spin12Bat: coTinhNang('spin12'),
  rutTienBat: coTinhNang('rutTien')
});

module.exports = { coTinhNang, trangThaiCongKhai };
