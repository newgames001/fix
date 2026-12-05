-- =====================================================================
-- SCHEMA CSDL CAFE SỬA GC - SQLite
-- Mọi truy vấn trong mã nguồn dùng tham số ?, không nối chuỗi SQL
-- =====================================================================

PRAGMA foreign_keys = ON;

-- Người chơi: hồ sơ và số dư chính
CREATE TABLE IF NOT EXISTS nguoi_choi (
  telegram_id        INTEGER PRIMARY KEY,
  ten_hien_thi       TEXT NOT NULL DEFAULT 'Nguoi choi',
  avatar             TEXT,
  cap                INTEGER NOT NULL DEFAULT 1,
  exp                INTEGER NOT NULL DEFAULT 0,
  max_exp            INTEGER NOT NULL DEFAULT 500,
  dau                REAL NOT NULL DEFAULT 0,
  tien_xanh          INTEGER NOT NULL DEFAULT 0,
  vnd_noi_bo         INTEGER NOT NULL DEFAULT 0,
  lo_may_dao         INTEGER NOT NULL DEFAULT 1,
  toc_do_gio         INTEGER NOT NULL DEFAULT 25,
  lo_kho             INTEGER NOT NULL DEFAULT 1,
  suc_chua           INTEGER NOT NULL DEFAULT 600,
  ve                 INTEGER NOT NULL DEFAULT 0,
  manh               INTEGER NOT NULL DEFAULT 5,
  hop_bi_an          INTEGER NOT NULL DEFAULT 1,
  ma_gioi_thieu      TEXT UNIQUE,
  nguoi_moi_gioi     INTEGER,
  thoi_diem_bat_dau  INTEGER,
  dang_khai_thac     INTEGER NOT NULL DEFAULT 0,
  hoan_thanh_chu_ky  INTEGER NOT NULL DEFAULT 0,
  buffer_dao         REAL NOT NULL DEFAULT 0,
  thoi_diem_ad_cuoi  INTEGER NOT NULL DEFAULT 0,
  thoi_diem_tao      INTEGER NOT NULL,
  thoi_diem_cap_nhat INTEGER NOT NULL,
  FOREIGN KEY (nguoi_moi_gioi) REFERENCES nguoi_choi (telegram_id)
);

-- Mã quà tặng và lịch sử đổi
CREATE TABLE IF NOT EXISTS giftcode (
  ma          TEXT PRIMARY KEY,
  mo_ta       TEXT,
  dau         INTEGER NOT NULL DEFAULT 0,
  tien_xanh   INTEGER NOT NULL DEFAULT 0,
  vnd         INTEGER NOT NULL DEFAULT 0,
  ve          INTEGER NOT NULL DEFAULT 0,
  manh        INTEGER NOT NULL DEFAULT 0,
  tong_luot   INTEGER NOT NULL DEFAULT 1,
  da_dung     INTEGER NOT NULL DEFAULT 0,
  han_den     INTEGER,
  kich_hoat   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS lich_su_dung_code (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id  INTEGER NOT NULL,
  ma           TEXT NOT NULL,
  thoi_diem    INTEGER NOT NULL,
  UNIQUE (telegram_id, ma)
);

-- Nhiệm vụ chiến dịch
CREATE TABLE IF NOT EXISTS nhiem_vu (
  id              TEXT PRIMARY KEY,
  ten             TEXT NOT NULL,
  mo_ta           TEXT,
  kenh_url        TEXT,
  phan_thuong_dau INTEGER NOT NULL DEFAULT 0,
  nhom            TEXT NOT NULL DEFAULT 'chinh_thuc',
  kich_hoat       INTEGER NOT NULL DEFAULT 1,
  thu_tu          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS nhiem_vu_hoan_thanh (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id   INTEGER NOT NULL,
  nhiem_vu_id   TEXT NOT NULL,
  thoi_diem     INTEGER NOT NULL,
  UNIQUE (telegram_id, nhiem_vu_id)
);

-- Sổ giao dịch bất biến cho mọi biến động tài nguyên
CREATE TABLE IF NOT EXISTS giao_dich (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id         INTEGER NOT NULL,
  loai                TEXT NOT NULL,
  mo_ta               TEXT,
  dau_thay_doi        REAL NOT NULL DEFAULT 0,
  tien_xanh_thay_doi  INTEGER NOT NULL DEFAULT 0,
  vnd_thay_doi        INTEGER NOT NULL DEFAULT 0,
  so_du_dau           REAL NOT NULL DEFAULT 0,
  thoi_diem           INTEGER NOT NULL,
  tham_chieu          TEXT
);
CREATE INDEX IF NOT EXISTS idx_giao_dich_user ON giao_dich (telegram_id);

-- Đơn rút tiền thủ công: trạng thái cho_duyet | da_tra | tu_choi
CREATE TABLE IF NOT EXISTS don_rut (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  ma_don            TEXT UNIQUE NOT NULL,
  telegram_id       INTEGER NOT NULL,
  so_tien           INTEGER NOT NULL,
  ten_chu_ma_hoa    TEXT NOT NULL,
  so_tk_ma_hoa      TEXT NOT NULL,
  ngan_hang         TEXT NOT NULL DEFAULT 'VCB',
  trang_thai        TEXT NOT NULL DEFAULT 'cho_duyet',
  noi_giu_cho       REAL NOT NULL DEFAULT 0,
  id_idempotency    TEXT UNIQUE,
  nguoi_duyet       TEXT,
  thoi_diem_tao     INTEGER NOT NULL,
  thoi_diem_xu_ly   INTEGER,
  ghi_chu           TEXT
);
CREATE INDEX IF NOT EXISTS idx_don_rut_user ON don_rut (telegram_id);
CREATE INDEX IF NOT EXISTS idx_don_rut_status ON don_rut (trang_thai);

-- Spin 12 Con giáp: mỗi phiên có kết quả chung; cược và lịch sử theo từng người chơi
-- phien la ID noi bo tang lien tuc, khong phai ma hien thi 000-999.
-- Ma hien thi duoc tinh o API de tranh trung khoa khi quay vong sau 999.
CREATE TABLE IF NOT EXISTS phien_spin (
  phien        INTEGER PRIMARY KEY,
  ket_qua      TEXT NOT NULL,                 -- 3 cầu, ví dụ "0,5,11" (id con giáp)
  da_tat_toan  INTEGER NOT NULL DEFAULT 0,    -- 1 khi đã trả thưởng cho mọi người
  tong_cuoc    INTEGER NOT NULL DEFAULT 0,
  tong_tra     INTEGER NOT NULL DEFAULT 0,
  thoi_diem    INTEGER NOT NULL
);

-- Bộ đếm mã phiên hiển thị: chỉ tăng khi một phiên được tất toán thành công.
-- ID phien_spin vẫn là khóa nội bộ duy nhất, không quay vòng.
CREATE TABLE IF NOT EXISTS spin12_bo_dem (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  so_phien_hoan_thanh INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO spin12_bo_dem (id, so_phien_hoan_thanh)
SELECT 1, COALESCE((SELECT phien - CASE WHEN da_tat_toan = 1 THEN 0 ELSE 1 END
  FROM phien_spin ORDER BY phien DESC LIMIT 1), 0);

CREATE TABLE IF NOT EXISTS cuoc_spin (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id  INTEGER NOT NULL,
  phien        INTEGER NOT NULL,
  cua          INTEGER NOT NULL,              -- id con giáp 0..11
  so_tien      INTEGER NOT NULL,              -- gram
  UNIQUE (telegram_id, phien, cua)
);
CREATE INDEX IF NOT EXISTS idx_cuoc_spin_phien ON cuoc_spin (phien);

CREATE TABLE IF NOT EXISTS lich_su_spin (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id  INTEGER NOT NULL,
  phien        INTEGER NOT NULL,
  ket_qua      TEXT NOT NULL,
  tong_cuoc    INTEGER NOT NULL,
  tong_tra     INTEGER NOT NULL,
  thang_thua   INTEGER NOT NULL,              -- tong_tra - tong_cuoc
  thoi_diem    INTEGER NOT NULL,
  UNIQUE (telegram_id, phien)
);
CREATE INDEX IF NOT EXISTS idx_lich_su_spin_user ON lich_su_spin (telegram_id, phien);

-- Lượt xem quảng cáo (chống gửi trùng)
CREATE TABLE IF NOT EXISTS luot_quang_cao (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id     INTEGER NOT NULL,
  impression_id   TEXT UNIQUE NOT NULL,
  dau_thuong      INTEGER NOT NULL DEFAULT 0,
  manh_thuong     INTEGER NOT NULL DEFAULT 0,
  thoi_diem       INTEGER NOT NULL
);


-- Quỹ thanh toán riêng của Spin 12 Con giáp. Quỹ được phép âm; không chặn trả thưởng.
CREATE TABLE IF NOT EXISTS quy_game (
  ma_game TEXT PRIMARY KEY,
  so_du REAL NOT NULL DEFAULT 0,
  so_du_ban_dau REAL NOT NULL DEFAULT 0,
  tong_bom REAL NOT NULL DEFAULT 0,
  tong_thu_cuoc REAL NOT NULL DEFAULT 0,
  tong_tra_thuong REAL NOT NULL DEFAULT 0,
  tong_hoan_cuoc REAL NOT NULL DEFAULT 0,
  thoi_diem_cap_nhat INTEGER NOT NULL
);

INSERT OR IGNORE INTO quy_game (ma_game, so_du, tong_bom, tong_tra_thuong, thoi_diem_cap_nhat)
VALUES ('spin12', 0, 0, 0, CAST(strftime('%s','now') AS INTEGER));

CREATE TABLE IF NOT EXISTS lich_su_quy_game (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ma_game TEXT NOT NULL,
  loai TEXT NOT NULL,
  so_tien REAL NOT NULL,
  so_du_truoc REAL NOT NULL,
  so_du_sau REAL NOT NULL,
  ghi_chu TEXT,
  nguoi_thuc_hien TEXT,
  thoi_diem INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lich_su_quy_game ON lich_su_quy_game (ma_game, id DESC);

-- Chống gửi trùng các tin Inbox Quản Lý Spin12.
CREATE TABLE IF NOT EXISTS spin12_thong_bao_quan_ly (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phien INTEGER NOT NULL,
  loai TEXT NOT NULL,
  trang_thai TEXT NOT NULL DEFAULT 'pending',
  so_lan_thu INTEGER NOT NULL DEFAULT 0,
  loi_cuoi TEXT,
  thoi_diem_cap_nhat INTEGER NOT NULL,
  UNIQUE (phien, loai)
);

-- Cấu hình hệ thống đọc/ghi qua trang quản trị
CREATE TABLE IF NOT EXISTS cau_hinh_he_thong (
  khoa   TEXT PRIMARY KEY,
  gia_tri TEXT NOT NULL,
  mo_ta  TEXT
);

-- Tài khoản quản trị được phép (liên kết Telegram ID)
CREATE TABLE IF NOT EXISTS quan_tri (
  telegram_id   INTEGER PRIMARY KEY,
  ten_dang_nhap TEXT,
  vai_tro      TEXT NOT NULL DEFAULT 'admin',
  thoi_diem_tao INTEGER NOT NULL
);

-- Nhật ký thao tác quản trị
CREATE TABLE IF NOT EXISTS nhat_ky_quan_tri (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  hanh_dong       TEXT NOT NULL,
  doi_tuong       TEXT,
  chi_tieu        TEXT,
  nguoi_thuc_hien TEXT,
  thoi_diem       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_nhat_ky_thoi_diem ON nhat_ky_quan_tri (thoi_diem);

-- Thông tin ngân hàng người chơi: chỉ lưu bản mã hóa, không lưu plaintext
CREATE TABLE IF NOT EXISTS ngan_hang_nguoi_choi (
  telegram_id      INTEGER PRIMARY KEY,
  ten_chu_ma_hoa  TEXT NOT NULL,
  so_tk_ma_hoa    TEXT NOT NULL,
  ngan_hang       TEXT NOT NULL DEFAULT 'VCB',
  thoi_diem_cap_nhat INTEGER NOT NULL
);
