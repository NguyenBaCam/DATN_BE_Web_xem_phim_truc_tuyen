# 🔧 Hướng dẫn sử dụng Scripts Database

## 📁 Vị trí Scripts

Tất cả scripts được lưu tại: `vaphim-backend/scripts/`

## 🛠️ Các Scripts có sẵn

### 1. Kiểm tra Database

#### `check-all-tables-detailed.js`

Kiểm tra nhanh tất cả các bảng, hiển thị cột còn thiếu.

```bash
cd vaphim-backend
node scripts/check-all-tables-detailed.js
```

**Kết quả:**

- ✅ Danh sách các bảng đầy đủ cột
- ⚠️ Danh sách các bảng thiếu cột (kèm tên cột)

---

#### `check-database-sync.js`

Kiểm tra chi tiết toàn diện và xuất báo cáo JSON.

```bash
node scripts/check-database-sync.js
```

**Xuất file:** `database/database-check-report.json`

---

### 2. Sửa Database

#### `fix-all-missing-columns.js` ⭐ QUAN TRỌNG

Script tổng hợp để thêm TẤT CẢ các cột còn thiếu.

```bash
node scripts/fix-all-missing-columns.js
```

**Thực hiện:**

- ✅ Thêm 19 cột còn thiếu
- ✅ Tạo 4 indexes mới
- ✅ Thêm 1 foreign key
- ✅ Tự động kiểm tra cột đã tồn tại (safe to run multiple times)

---

#### `fix-magoiDichVu-column.js`

Sửa lỗi khẩn cấp cho bảng NGUOIDUNG (chỉ thêm 1 cột).

```bash
node scripts/fix-magoiDichVu-column.js
```

---

#### `add-ngayBatDauDangKy.js`

Thêm cột NgayBatDauDangKy vào bảng NGUOIDUNG.

```bash
node scripts/add-ngayBatDauDangKy.js
```

---

### 3. Kiểm tra Tên Bảng

#### `check-table-names.js`

Kiểm tra tên bảng chính xác và case sensitivity.

```bash
node scripts/check-table-names.js
```

---

### 4. Test API

#### `test-all-apis.js`

Test tất cả các API chính sau khi sửa database.

```bash
node test-all-apis.js
```

**Test includes:**

- ✅ Login
- ✅ Movies
- ✅ Genres
- ✅ User Profile
- ✅ Subscription Plans
- ✅ Favorites
- ✅ Watch History

---

## 🚀 Quy trình khuyến nghị

### Khi phát hiện lỗi database:

```bash
# Bước 1: Kiểm tra vấn đề
cd vaphim-backend
node scripts/check-all-tables-detailed.js

# Bước 2: Sửa tất cả vấn đề (nếu có)
node scripts/fix-all-missing-columns.js

# Bước 3: Xác nhận đã sửa xong
node scripts/check-all-tables-detailed.js

# Bước 4: Test API
node test-all-apis.js

# Bước 5: Restart backend
pm2 restart vaphim-api
# hoặc
npm restart
```

---

## ⚠️ Lưu ý quan trọng

### Case Sensitivity

- **Windows MySQL:** Không phân biệt chữ hoa/thường
  - `NGUOIDUNG`, `nguoidung`, `NguoiDung` → cùng 1 bảng
- **Linux MySQL:** Phân biệt chữ hoa/thường
  - Cần đảm bảo tên bảng khớp chính xác

### Backup trước khi sửa

```bash
# Backup database
mysqldump -u root vaphim_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore nếu cần
mysql -u root vaphim_db < backup_20260113_123456.sql
```

### Scripts an toàn

- Tất cả scripts đều kiểm tra cột đã tồn tại trước khi thêm
- An toàn để chạy nhiều lần
- Không xóa dữ liệu hiện có

---

## 📊 Database hiện tại

### Tổng quan:

- **18 bảng chính** + 4 bảng quan hệ
- **Tất cả bảng** đã đầy đủ cột theo schema tiếng Việt
- **Indexes** đã được tối ưu
- **Foreign keys** đã được thiết lập đầy đủ

### Schema tiếng Việt:

- File gốc: `database/schema_final_tiengviet.sql`
- Tất cả tên bảng: viết thường (nguoidung, phim, ...)
- Tất cả tên cột: PascalCase (MaNguoiDung, TieuDe, ...)

---

## 🔗 Tài liệu liên quan

- [DATABASE_FIX_REPORT.md](../DATABASE_FIX_REPORT.md) - Báo cáo chi tiết
- [FIX_SUMMARY.md](../FIX_SUMMARY.md) - Tóm tắt ngắn gọn
- [schema_final_tiengviet.sql](../database/schema_final_tiengviet.sql) - Schema đầy đủ

---

## 💡 Tips

### Chạy kiểm tra định kỳ

Thêm vào CI/CD hoặc chạy định kỳ:

```bash
# Hàng ngày kiểm tra
node scripts/check-all-tables-detailed.js
```

### Debug khi có lỗi

```bash
# Xem cấu trúc bảng cụ thể
mysql -u root -D vaphim_db -e "DESCRIBE nguoidung"

# Xem tất cả bảng
mysql -u root -D vaphim_db -e "SHOW TABLES"
```

---

**Cập nhật lần cuối:** 13/01/2026  
**Trạng thái:** ✅ Database hoàn hảo, tất cả scripts sẵn sàng
