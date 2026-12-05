// Cấu hình ứng dụng Express: bảo mật, tĩnh, API và xử lý lỗi
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const cauHinh = require('./cau-hinh/nap-moi-truong');
const routes = require('./duong-dan');
const { loi404, loiTongThe } = require('./middleware/xu-ly-loi');
const { gioiHanChung } = require('./middleware/gioi-han-request');

const app = express();

// Tin proxy của Render — sửa lỗi X-Forwarded-For
app.set('trust proxy', 1);

// CSP tắt để tương thích FontAwesome CDN trong Telegram Mini App; các nguồn khác do helmet cấu hình mặc định
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors(cauHinh.nguonCors.length ? { origin: cauHinh.nguonCors } : true));
app.use(express.json({ limit: '256kb' }));

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/manager/spin12', gioiHanChung, require('./duong-dan/api-spin12-quan-ly'));
app.use('/api', gioiHanChung, routes);

app.use(loi404);
app.use(loiTongThe);

module.exports = app;
