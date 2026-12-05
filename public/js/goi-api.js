// Lớp gọi API chung: gắn JWT, chuẩn hóa phản hồi lỗi
const api = {
  duongDan: '/api',
  token: sessionStorage.getItem('cfsgc_token') || '',

  datToken(token) {
    this.token = token;
    if (token) sessionStorage.setItem('cfsgc_token', token);
    else sessionStorage.removeItem('cfsgc_token');
  },

  async goi(phuongThuc, duongDan, thanThe) {
    const luaCai = {
      method: phuongThuc,
      headers: { 'Content-Type': 'application/json' }
    };
    if (this.token) luaCai.headers.Authorization = 'Bearer ' + this.token;
    if (thanThe !== undefined) luaCai.body = JSON.stringify(thanThe);

    const phanHoi = await fetch(this.duongDan + duongDan, luaCai);
    let duLieu = null;
    try {
      duLieu = await phanHoi.json();
    } catch {
      duLieu = { thanhCong: false, thongBao: 'Lỗi phản hồi từ máy chủ.' };
    }
    if (!duLieu.thanhCong) {
      // Phiên cũ không còn hợp lệ (DB được reset hoặc token hết hạn): xóa token và đăng nhập lại 1 lần
      if (phanHoi.status === 401 && ['NGUOI_CHOI_KHONG_TON_TAI', 'TOKEN_KHONG_HOP_LE', 'THIEU_TOKEN'].includes(duLieu.maLoi)) {
        const lanCuoi = Number(sessionStorage.getItem('cfsgc_tai_lai') || 0);
        if (Date.now() - lanCuoi > 15000) {
          sessionStorage.setItem('cfsgc_tai_lai', String(Date.now()));
          this.datToken('');
          window.location.reload();
        }
      }
      const loi = new Error(duLieu.thongBao || 'Không thực hiện được thao tác.');
      loi.maLoi = duLieu.maLoi;
      throw loi;
    }
    return duLieu.duLieu;
  },

  get(duongDan) {
    return this.goi('GET', duongDan);
  },

  post(duongDan, thanThe) {
    return this.goi('POST', duongDan, thanThe || {});
  }
};

export default api;
