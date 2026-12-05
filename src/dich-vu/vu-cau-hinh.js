// Cấu hình công khai cho frontend và cấu hình nội bộ cho quản trị
const hCauHinh = require('../mo-hinh/h-cau-hinh');
const hangSo = require('../cau-hinh/hang-so-game');
const { trangThaiCongKhai } = require('../cau-hinh/tinh-nang');

const layTyGia = () => Math.max(1, hCauHinh.soNguyen('ty_gia_dau_vao_vnd', hangSo.tyGiaDauSangVnd));
const layGoiQuyDoi = () => hangSo.goiQuyDoi.map((goi) => ({
  ...goi,
  vnd: Math.floor(goi.oil / layTyGia())
}));

const congKhai = () => ({
  ...trangThaiCongKhai(),
  tyGia: layTyGia(),
  goiQuyDoi: layGoiQuyDoi(),
  menhGiaRut: hangSo.menhGiaRut,
  cooldownQuangCao: hCauHinh.soNguyen('cooldown_quang_cao', hangSo.cooldownQuangCaoSec),
  thuongQuangCaoDau: hangSo.thuongQuangCaoDau,
  thuongQuangCaoManh: hangSo.thuongQuangCaoManh,
  spin12: {
    conGiap: hangSo.spin12.conGiap,
    mucCuoc: hangSo.spin12.mucCuoc,
    heSoThuong: hangSo.spin12.heSoThuong,
    heSoRong: hangSo.spin12.heSoRong,
    cuocToiDaMoiCua: hangSo.spin12.cuocToiDaMoiCua,
    cuocToiDaRong: hangSo.spin12.cuocToiDaRong
  }
});

const tatCa = () => hCauHinh.layTatCa();

const dat = (khoa, giaTri, moTa) => hCauHinh.dat(khoa, giaTri, moTa);

module.exports = { congKhai, tatCa, dat, layTyGia, layGoiQuyDoi };
