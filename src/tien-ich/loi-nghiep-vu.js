// Lỗi nghiệp vụ mang mã lỗi và trạng thái HTTP để controller trả về thống nhất
class LoiNghiepVu extends Error {
  constructor(message, maLoi = 'LOI_NGHIEP_VU', status = 400) {
    super(message);
    this.maLoi = maLoi;
    this.status = status;
  }
}

const loi = (message, maLoi, status) => new LoiNghiepVu(message, maLoi, status);

module.exports = { LoiNghiepVu, loi };
