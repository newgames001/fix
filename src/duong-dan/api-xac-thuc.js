const router = require('express').Router();
const { z } = require('zod');
const ctrl = require('../bo-dieu-khien/dk-xac-thuc');
const { kiemTraDuLieu } = require('../middleware/kiem-tra-du-lieu');

const schemaDangNhap = z.object({
  initData: z.string().min(1).optional(),
  maRef: z.string().max(32).optional()
});

router.post('/dang-nhap', kiemTraDuLieu(schemaDangNhap), ctrl.dangNhapTelegram);

const schemaDev = z.object({
  telegramId: z.number().int().positive().optional(),
  tenHienThi: z.string().max(64).optional(),
  maRef: z.string().max(32).optional()
});
router.post('/dang-nhap-dev', kiemTraDuLieu(schemaDev), ctrl.dangNhapPhatTrien);

module.exports = router;
