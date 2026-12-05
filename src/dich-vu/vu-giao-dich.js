// Ghi sổ giao dịch và xử lý thăng cấp theo EXP
const hGiaoDich = require('../mo-hinh/h-giao-dich');
const hNguoiChoi = require('../mo-hinh/h-nguoi-choi');

const ghiGiaoDich = (duLieu, dbNgoai) => hGiaoDich.them(duLieu, dbNgoai);

// Tăng cấp khi EXP vượt mốc; công thức mốc cấp sau lớn dần 20%
const nangCapTheoExp = (telegramId) => {
  const nc = hNguoiChoi.timTheoId(telegramId);
  if (!nc) return;
  let exp = nc.exp;
  let maxExp = nc.max_exp;
  let cap = nc.cap;
  let coThayDoi = false;

  while (exp >= maxExp) {
    exp -= maxExp;
    cap += 1;
    maxExp = Math.round(maxExp * 1.2);
    coThayDoi = true;
  }

  if (coThayDoi) {
    hNguoiChoi.capNhat(telegramId, { exp, max_exp: maxExp, cap });
  }
};

module.exports = { ghiGiaoDich, nangCapTheoExp };
