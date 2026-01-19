# 🗄️ HƯỚNG DẪN SETUP MYSQL DATABASE

## 📋 Tổng quan

Database schema đã được chuyển đổi sang **tiếng Việt** với:

- ✅ Tên bảng: **Tiếng Việt không dấu viết thường** (VD: nguoidung, phim, theloai)
- ✅ Tên thuộc tính: **PascalCase** (VD: HoTen, DiemDanhGia, ThoiGianTao)
- ✅ Comment đầy đủ cho mọi bảng và cột
- ✅ Seed data mẫu đầy đủ
- ❌ **Các bảng tiếng Anh đã bị XÓA** (actors, countries, directors, genres)

---

## ⚠️ QUAN TRỌNG: Tên Bảng

- **Schema files**: Hiển thị UPPERCASE (NGUOIDUNG, PHIM) cho dễ đọc
- **MySQL thực tế**: Lưu lowercase (nguoidung, phim) - tự động trên Windows/Mac
- **Models**: Dùng UPPERCASE trong `tableName`, MySQL tự convert
- **Đã xóa**: Tất cả bảng tên tiếng Anh (actors, countries, directors, genres, phim\_\*)

---

## 🚀 CÁCH 1: Setup tự động bằng PowerShell (Khuyến nghị)

### Bước 1: Mở PowerShell trong thư mục database

```powershell
cd d:\DoAn\vaphim-backend\database
```

### Bước 2: Chạy script setup

```powershell
.\setup-mysql.ps1
```

### Bước 3: Làm theo hướng dẫn

Script sẽ hỏi:

- MySQL Host (mặc định: localhost)
- MySQL Port (mặc định: 3306)
- MySQL Username (mặc định: root)
- MySQL Password

Sau đó tự động:

1. ✅ Kiểm tra kết nối MySQL
2. ✅ Tạo database `vaphim_db`
3. ✅ Tạo 14 bảng với schema tiếng Việt
4. ✅ Import seed data (phim, user, thể loại, diễn viên...)
5. ✅ Hiển thị thống kê dữ liệu

---

## 🔧 CÁCH 2: Setup thủ công

### Bước 1: Đăng nhập MySQL

```bash
mysql -u root -p
```

### Bước 2: Tạo schema

```bash
source d:/DoAn/vaphim-backend/database/schema_tiengviet.sql
```

Hoặc:

```powershell
Get-Content schema_tiengviet.sql | mysql -u root -p
```

### Bước 3: Import seed data

```bash
mysql -u root -p vaphim_db < seed_data.sql
```

Hoặc:

```powershell
Get-Content seed_data.sql | mysql -u root -p vaphim_db
```

---

## 📊 Database Structure

### Danh sách 14 bảng:

| STT | Tên Bảng      | Tiếng Anh        | Mô tả                   |
| --- | ------------- | ---------------- | ----------------------- |
| 1   | NGUOIDUNG     | users            | Quản lý người dùng      |
| 2   | THELOAI       | categories       | Thể loại phim           |
| 3   | DIENVIEN      | actors           | Thông tin diễn viên     |
| 4   | PHIM          | movies           | Thông tin phim          |
| 5   | TAP_PHIM      | episodes         | Tập phim (cho phim bộ)  |
| 6   | PHIM_THELOAI  | movie_categories | Liên kết phim-thể loại  |
| 7   | PHIM_DIENVIEN | movie_actors     | Liên kết phim-diễn viên |
| 8   | BINHLUAN      | comments         | Bình luận phim          |
| 9   | DANHGIA       | ratings          | Đánh giá phim           |
| 10  | YEU_THICH     | favorites        | Danh sách yêu thích     |
| 11  | XEM_SAU       | watch_later      | Danh sách xem sau       |
| 12  | LICH_SU_XEM   | watch_history    | Lịch sử xem             |
| 13  | GOI_DICH_VU   | subscriptions    | Gói dịch vụ Premium     |
| 14  | THANH_TOAN    | payments         | Lịch sử thanh toán      |

---

## 📦 Seed Data có sẵn

### Người dùng (5 users):

- `admin@vaphim.com` - Admin account
- `user@vaphim.com` - User thường
- `premium@vaphim.com` - Premium user
- `basic@vaphim.com` - Basic user
- `test@vaphim.com` - Test account

### Phim (10 movies):

- Deadpool & Wolverine
- Venom: Kèo Cuối
- The Wild Robot
- Transformers One
- Venom (2018)
- Venom 2
- Terrifier 3
- Alien: Romulus
- The Substance
- Gladiator II

### Thể loại (19 categories):

Hành Động, Phiêu Lưu, Hoạt Hình, Hài Hước, Tội Phạm, Tài Liệu, Chính Kịch, Gia Đình, Viễn Tưởng, Lịch Sử, Kinh Dị, Nhạc Kịch, Bí Ẩn, Lãng Mạn, Khoa Học Viễn Tưởng, TV Movie, Gây Cấn, Chiến Tranh, Miền Tây

### Diễn viên (10 actors):

Tom Cruise, Scarlett Johansson, Robert Downey Jr., Chris Evans, Dwayne Johnson, Gal Gadot, Ryan Reynolds, Zendaya, Tom Holland, Leonardo DiCaprio

### Dữ liệu khác:

- ✅ 4 tập phim mẫu
- ✅ 9 đánh giá
- ✅ 12 bình luận (có cả reply)
- ✅ 10 yêu thích
- ✅ 11 xem sau
- ✅ 8 lịch sử xem
- ✅ 2 gói dịch vụ
- ✅ 2 thanh toán

---

## 🔐 Cập nhật .env

Sau khi setup xong, cập nhật file `.env`:

```env
# Database tiếng Việt
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=vaphim_db

# Sử dụng database thật
USE_MOCK_DB=false
```

---

## ✅ Kiểm tra kết quả

### Query kiểm tra số lượng dữ liệu:

```sql
USE vaphim_db;

SELECT 'THELOAI' AS Bang, COUNT(*) AS SoLuong FROM THELOAI
UNION ALL SELECT 'NGUOIDUNG', COUNT(*) FROM NGUOIDUNG
UNION ALL SELECT 'DIENVIEN', COUNT(*) FROM DIENVIEN
UNION ALL SELECT 'PHIM', COUNT(*) FROM PHIM
UNION ALL SELECT 'TAP_PHIM', COUNT(*) FROM TAP_PHIM
UNION ALL SELECT 'BINHLUAN', COUNT(*) FROM BINHLUAN
UNION ALL SELECT 'DANHGIA', COUNT(*) FROM DANHGIA;
```

Kết quả mong đợi:

```
+-------------+----------+
| Bang        | SoLuong  |
+-------------+----------+
| THELOAI     |       19 |
| NGUOIDUNG   |        5 |
| DIENVIEN    |       10 |
| PHIM        |       10 |
| TAP_PHIM    |        4 |
| BINHLUAN    |       12 |
| DANHGIA     |        9 |
+-------------+----------+
```

### Query lấy top phim:

```sql
SELECT Id, TieuDe, DiemDanhGia, LuotXem, LoaiPhim
FROM PHIM
ORDER BY DoPhoBien DESC
LIMIT 5;
```

---

## 🔄 Đồng bộ Sequelize Models

Sau khi setup database, bạn cần cập nhật Sequelize models để sử dụng tên bảng và cột tiếng Việt.

### Ví dụ: User Model

```javascript
// src/models/User.js
const User = sequelize.define(
  "User",
  {
    // Cột Id thay vì id
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    Email: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    MatKhau: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    HoTen: DataTypes.STRING(255),
    // ... các cột khác
  },
  {
    tableName: "NGUOIDUNG", // Tên bảng tiếng Việt
    timestamps: true,
    createdAt: "ThoiGianTao",
    updatedAt: "ThoiGianCapNhat",
  }
);
```

---

## 🎯 Testing

### Test kết nối:

```javascript
// test-db-connection.js
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("vaphim_db", "root", "password", {
  host: "localhost",
  dialect: "mysql",
});

sequelize
  .authenticate()
  .then(() => console.log("✅ Kết nối thành công!"))
  .catch((err) => console.error("❌ Lỗi:", err));
```

---

## 📝 Notes

1. **Tên bảng IN HOA**: Tất cả tên bảng đều viết IN HOA (NGUOIDUNG, PHIM, THELOAI...)

2. **Tên cột PascalCase**: Tất cả tên cột viết PascalCase (HoTen, DiemDanhGia, ThoiGianTao...)

3. **Comment đầy đủ**: Mỗi bảng và cột đều có COMMENT giải thích rõ ràng

4. **Foreign Keys**: Tất cả khóa ngoại đều có ON DELETE CASCADE hoặc SET NULL

5. **Indexes**: Đã tạo indexes cho các cột thường xuyên query

6. **JSON Fields**: Các trường TheLoai, QuocGia, ThongTinBosung sử dụng JSON type

---

## 🆘 Troubleshooting

### Lỗi: Access denied for user 'root'@'localhost'

**Giải pháp**: Kiểm tra lại password MySQL

```bash
mysql -u root -p
# Nhập password chính xác
```

### Lỗi: Can't connect to MySQL server

**Giải pháp**: Khởi động MySQL service

```powershell
# Windows
net start MySQL80

# Hoặc qua Services.msc
```

### Lỗi: Table already exists

**Giải pháp**: Script đã có DROP DATABASE, nhưng nếu vẫn lỗi:

```sql
DROP DATABASE IF EXISTS vaphim_db;
```

### Lỗi: Character set issues

**Giải pháp**: Đảm bảo sử dụng utf8mb4:

```sql
ALTER DATABASE vaphim_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

---

## 🎉 Hoàn tất!

Sau khi setup xong, bạn có thể:

1. ✅ Khởi động backend server
2. ✅ Test API với database thật
3. ✅ Xem dữ liệu mẫu trên frontend
4. ✅ Bắt đầu phát triển tính năng mới

**Chúc bạn code vui vẻ! 🚀**
