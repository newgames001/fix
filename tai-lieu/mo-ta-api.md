# Mô tả API Cafe Sửa GC — Xưởng Gia Công

## Quy ước chung

- Gốc API: `/api`
- Định dạng phản hồi:

```json
{ "thanhCong": true, "duLieu": { }, "thongBao": "..." }
```

Khi lỗi:

```json
{ "thanhCong": false, "maLoi": "MA_LOI", "thongBao": "Mô tả lỗi" }
```

- Phần lớn endpoint người chơi yêu cầu header: `Authorization: Bearer <JWT>`.
- Mọi nhập liệu đều được kiểm tra bằng Zod ở tầng route trước khi vào nghiệp vụ.

## 1. Xác thực

### POST `/api/xac-thuc/dang-nhap`
Dùng trên Telegram Mini App, gửi `initData` do Telegram cung cấp.

| Trường | Kiểu | Bắt buộc |
|---|---|---|
| `initData` | string | Có (khi chạy thật) |
| `maRef` | string | Không, mã giới thiệu từ `start=` |

Phản hồi `duLieu`: `{ token, hoSo, vuaMoi, vaiTro }`.

### POST `/api/xac-thuc/dang-nhap-dev`
Chỉ hoạt động ở `NODE_ENV != production`, phục vụ kiểm thử giao diện.

| Trường | Kiểu |
|---|---|
| `telegramId` | number (mặc định 100000001) |
| `tenHienThi` | string |
| `maRef` | string |

## 2. Cấu hình công khai

### GET `/api/cau-hinh/cong-khai`
Không cần token. Phản hồi: `{ vongQuayBat, rutTienBat, tyGia, goiQuyDoi: [{ oil, vnd }], menhGiaRut: number[], cooldownQuangCao }`.

## 3. Người chơi

### GET `/api/nguoi-choi/ho-so`
Phản hồi: `{ hoSo, trangThaiKhaiThac }`; `hoSo` gồm `telegram_id, ten_hien_thi, cap, exp, max_exp, dau, tien_xanh, vnd_noi_bo, ve, manh, ...`.

### GET `/api/nguoi-choi/kho-do`
Phản hồi: `{ items: [{ loai, ten, moTa, soLuong }] }` chỉ gồm vật phẩm có số lượng lớn hơn 0.

## 4. Game gia công và nâng cấp

> Quy ước khối lượng: mọi con số trong payload và cột DB lưu bằng **gram (g)**. Giao diện dùng hàm `dinhDangKhoiLuong` tự trình bày g / kg / tấn (1 kg = 1.000 g, 100 g = 0,1 kg; 1 tấn = 1.000 kg); máy chủ không đổi đơn vị dữ liệu.

### GET `/api/game/khai-thac/trang-thai`
`{ dangKhaiThac, hoanThanh, buffer, tocDoGio, sucChua, conLaiChuKy, dayKho }`.

### POST `/api/game/khai-thac/bat-dau`
Khởi động chu kỳ 3 giờ; trả về trạng thái mới.

### POST `/api/game/khai-thac/thu-hoach`
`{ thuHoach, trangThai }`.

### GET `/api/game/nang-cap/thong-so`
`{ loMayDao, tocDoGio, giaMayDao, buocTocDo, loKho, sucChua, giaKho, mucTieuKho }`.

### POST `/api/game/nang-cap/may-dao`
Trừ Điểm Thợ, tăng tốc gia công (dữ liệu g/giờ; hiển thị tự đổi kg/giờ khi đạt 1.000 g/giờ); trả hồ sơ mới.

### POST `/api/game/nang-cap/kho`
Trừ thành phẩm (dữ liệu gram g), tăng sức chứa kho; trả hồ sơ mới; giao diện tự quy đổi g/kg/tấn.

## 5. Tiện ích

### POST `/api/game/giftcode/doi`
Body `{ ma }`; phản hồi `{ dau, tienXanh, vnd, ve, manh, moTa }`.

### POST `/api/game/quang-cao/nhan-thuong`
Body `{ impressionId }` (mã lượt xem từ SDK quảng cáo); phản hồi `{ cooldownConLai, thuongDau, thuongManh }`.

### GET `/api/game/quang-cao/cooldown`
`{ cooldownConLai }` (giây còn lại).

### Spin 12 Con giáp (thay Vòng quay may mắn)
Mọi route dưới đây chỉ chạy khi công tắc `spin12` bật (`FEATURE_SPIN_12=true`), nếu tắt trả 403 `TINH_NANG_TAM_NGUNG`. Mọi người chơi chung một phiên theo đồng hồ máy chủ; chu kỳ 62 giây: Chờ cược 45s, Khóa cược 5s, Quay 9s (3 cầu x 3s), Kết quả 3s. Tiền cược/thưởng tính bằng gram (g) trên số dư `dau`.

### GET `/api/game/spin-12-con-giap/trang-thai`
Trả `{ nowMs, phien, giaiDoan (CUOC|KHOA|QUAY|KET_QUA), hetGiaiDoanMs, batDauQuayMs, giayMoiCau, ketQua (3 id, chỉ có từ giai đoạn QUAY), cuocCuaToi[12], tongCuoc[12] (tổng của mọi người chơi), soDu, phienTruoc { phien, ketQua, coCuoc, cuoc, tra, thangThua } }`. Mỗi lần gọi server tự tất toán các phiên đã xong.

### POST `/api/game/spin-12-con-giap/dat-cuoc`
Body `{ cua (0..11), soTien }`, `soTien` phải thuộc `mucCuoc`. Chỉ nhận trong giai đoạn CUOC. Lỗi: `DA_KHOA_CUOC`, `KHONG_DU_SO_DU`, `VUOT_HAN_MUC`, `MUC_CUOC_KHONG_HOP_LE`. Trả trạng thái như `trang-thai`.

### POST `/api/game/spin-12-con-giap/xoa-cuoc`
Xóa toàn bộ cược của mình trong phiên hiện tại và hoàn tiền (chỉ giai đoạn CUOC).

### POST `/api/game/spin-12-con-giap/cuoc-lai`
Lặp lại cược của phiên gần nhất bạn đã tham gia (chỉ giai đoạn CUOC, chỉ khi phiên này chưa cược). Lỗi: `DA_CO_CUOC`, `CHUA_CO_CUOC_CU`.

### GET `/api/game/spin-12-con-giap/lich-su`
`{ phien: [{ phien, ketQua, cuoc, tra, thangThua }], tongHop: { soPhien, soThang, soThua, laiLo } }` tối đa 50 phiên gần nhất.

## 6. Nhiệm vụ, bạn bè, xếp hạng

### GET `/api/game/nhiem-vu/danh-sach`
`{ chinhThuc: [...], doiTac: [...] }`, mỗi nhiệm vụ có `id, ten, mo_ta, phan_thuong_dau, done`.

### POST `/api/game/nhiem-vu/kiem-tra`
Body `{ nhiemVuId }`; `{ thuongDau }`.

### GET `/api/game/ban-be/thong-ke`
`{ soMoi, dauThuong, expThuong, linkMoi }`.

### GET `/api/game/xep-hang/:loai`
`:loai` = `invite` hoặc `video`; `{ bang: [{ name, score }] }`.

## 7. Tài chính

### GET `/api/tai-chinh/tong-quan`
`{ dau, vndNoiBo, goiQuyDoi, menhGiaRut, thongTinBank, lichSu }`.

`thongTinBank`: `{ daLienKet, nganHang?, chuTaiKhoan?, soTaiKhoanChe? }`.

### POST `/api/tai-chinh/quy-doi`
Body `{ chiSoGoi }` (0–3); `{ vndMoi, dauConLai }`.

### POST `/api/tai-chinh/ngan-hang/lien-ket`
Body `{ chuTaiKhoan, soTaiKhoan }`; trả về `thongTinBank` sau khi lưu bản mã hóa.

### GET `/api/tai-chinh/ngan-hang/thong-tin`
Trả về `thongTinBank`.

### POST `/api/tai-chinh/rut/tao-don`
Body `{ soTien, idIdempotency? }`; `{ maDon, trangThai: "cho_duyet" }`. Số dư VND nội bộ được giữ chỗ trong transaction.

### GET `/api/tai-chinh/rut/lich-su`
`{ lichSu: [{ maDon, soTien, nganHang, soTaiKhoanChe, trangThai, thoiDiemTao }] }`; trạng thái `cho_duyet | da_tra | tu_choi`.

## 8. Quản trị (JWT vai trò `admin`)

### POST `/api/quan-tri/ma-bi-mat`
Công khai, không yêu cầu token người chơi. Body `{ ma }` so với `ADMIN_MA_BI_MAT` trong `.env`; đúng trả `{ token }` (JWT vai trò `admin`), sai trả 401 `SAI_MA_BI_MAT`. Người chơi nhập mã này ngay tại ô GiftCode (`/api/game/giftcode/doi` chỉ chạy khi mã không phải mã quản trị).

| Endpoint | Chức năng |
|---|---|
| GET `/api/quan-tri/nguoi-choi` | Danh sách người chơi |
| GET `/api/quan-tri/don-rut` | Đơn `cho_duyet` |
| POST `/api/quan-tri/don-rut/xu-ly` | Body `{ maDon, ketQua: "da_tra"\|"tu_choi", ghiChu? }` |
| GET `/api/quan-tri/giftcode` | Danh sách mã |
| POST `/api/quan-tri/giftcode/tao` | `{ ma?, moTa?, dau?, tienXanh?, vnd?, ve?, manh?, tongLuot?, hanDen? }` |
| GET `/api/quan-tri/nhiem-vu` | Danh sách nhiệm vụ |
| POST `/api/quan-tri/nhiem-vu/cap` | `{ id, kichHoat: boolean }` |
| GET `/api/quan-tri/nhat-ky` | 100 bản ghi gần nhất |
| GET `/api/quan-tri/cau-hinh` | Toàn bộ `cau_hinh_he_thong` |
| POST `/api/quan-tri/cau-hinh` | `{ khoa, giaTri, moTa? }` |

## 9. Mã lỗi thường gặp

| Mã lỗi | Ý nghĩa |
|---|---|
| `THIEU_TOKEN`, `TOKEN_KHONG_HOP_LE` | Thiếu hoặc sai/hết hạn JWT |
| `NGUOI_CHOI_KHONG_TON_TAI` | JWT còn hạn nhưng hồ sơ người chơi không còn trong DB (DB bị reset); trả 401, frontend tự xóa token và đăng nhập lại |
| `KHONG_CO_QUYEN` | Không phải vai trò quản trị |
| `TINH_NANG_TAM_NGUNG` | Tính năng đang tắt theo công tắc |
| `DUOI_MUC_TOI_THIEU`, `VOT_MUC_TOI_DA` | Dưới mức tối thiểu / trên mức tối đa rút |
| `DU_DU_VND` | Không đủ VND nội bộ để rút |
| `CO_DON_TREO` | Đã có đơn chờ duyệt chưa xử lý xong |
| `TRUNG_YEU_CAU` | Trùng yêu cầu theo khóa idempotency |
| `MA_HET_HAN`, `MA_HET_LUOT`, `MA_DUNG_ROI` | Giftcode không dùng được |
| `DANG_COOLDOWN` | Đang trong thời gian chờ xem quảng cáo |
