// Lớp gọi API quản trị: lưu JWT phiên, chuẩn hóa lỗi và xử lý hết hạn phiên
const api = {
  token: sessionStorage.getItem('admin_token') || '',

  datToken(token) {
    this.token = token || '';
    if (token) sessionStorage.setItem('admin_token', token);
    else sessionStorage.removeItem('admin_token');
  },

  async goi(phuongThuc, duongDan, thanThe) {
    const luaCai = {
      method: phuongThuc,
      headers: { 'Content-Type': 'application/json' }
    };
    if (this.token) luaCai.headers.Authorization = 'Bearer ' + this.token;
    if (thanThe !== undefined) luaCai.body = JSON.stringify(thanThe);

    const phanHoi = await fetch('/api' + duongDan, luaCai);
    let duLieu = null;
    try {
      duLieu = await phanHoi.json();
    } catch {
      duLieu = null;
    }
    if (!duLieu || !duLieu.thanhCong) {
      if (phanHoi.status === 401) {
        sessionStorage.removeItem('admin_token');
        window.location.reload();
      }
      const loi = new Error((duLieu && duLieu.thongBao) || 'Máy chủ phản hồi lỗi.');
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
