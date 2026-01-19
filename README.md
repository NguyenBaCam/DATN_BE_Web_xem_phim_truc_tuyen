# 🔌 VaPhim Backend API

**Node.js + Express + MySQL Backend cho nền tảng xem phim trực tuyến**

> ✅ **Status:** Database migrated to Vietnamese schema | Models updated | Production ready  
> 📅 **Last Updated:** January 13, 2026

---

## 🏗️ Kiến Trúc Hệ Thống

### Data Flow

```
Frontend ←→ Backend API ←→ TMDB/PhimAPI APIs
                ↓
           MySQL Database (User Data)
                ↓
           Redis Cache (Performance)
```

---

## 🚀 Stack Công Nghệ

| Công Nghệ | Phiên Bản | Mục Đích        |
| --------- | --------- | --------------- |
| Node.js   | 18+       | Môi trường chạy |
| Express   | 5         | Framework web   |
| MySQL     | 8.0       | Cơ sở dữ liệu   |
| Sequelize | -         | ORM             |
| JWT       | -         | Xác thực        |
| Redis     | -         | Bộ nhớ đệm      |
| Socket.io | -         | Thời gian thực  |
| Winston   | -         | Ghi log         |

---

## 📋 Yêu Cầu Hệ Thống

```
Node.js >= 18.0.0
MySQL >= 8.0.0
npm >= 9.x
```

---

## 🚀 Cài Đặt & Chạy

### 1. Cài đặt Dependencies

```bash
cd vaphim-backend
npm install
```

### 2. Tạo file .env

```env
NODE_ENV=development
PORT=5000

# Cơ sở dữ liệu (Cài đặt local)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=vaphim_db
DB_USER=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d

# Frontend
FRONTEND_URL=http://localhost:5173

# APIs
TMDB_API_KEY=your_tmdb_key
OPHIM_API_URL=https://phimapi.com

# Redis (tùy chọn cho bộ nhớ đệm)
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Setup Database

**Tùy chọn 1: Tạo database thủ công**

```bash
mysql -u root -p
CREATE DATABASE vaphim_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vaphim_db;
source database/schema_tiengviet.sql;
source database/seed_data.sql;
```

**Tùy chọn 2: Sử dụng script setup**

```bash
# Windows PowerShell
.\database\setup-db-quick.ps1

# Linux/Mac
bash database/setup-db-quick.sh
```

### 4. Chạy Server

```bash
npm run dev     # Development (với nodemon)
npm start       # Production
npm test        # Chạy unit tests
```

Server chạy tại: http://localhost:5000

---

## 📁 Cấu Trúc Thư Mục

```
vaphim-backend/
├── src/
│   ├── routes/              # Định tuyến API
│   ├── controllers/         # Xử lý request
│   ├── services/            # Logic nghiệp vụ
│   ├── models/              # Models Sequelize
│   ├── middlewares/         # Middleware
│   ├── utils/               # Hàm tiện ích
│   ├── config/              # Cấu hình
│   ├── socket/              # Socket.io thời gian thực
│   ├── validators/          # Kiểm tra đầu vào
│   └── app.js               # Cấu hình Express
│
├── database/
│   ├── schema_tiengviet.sql      # Schema database
│   ├── seed_data.sql             # Dữ liệu mẫu
│   ├── migrations/               # Migration database
│   └── setup-db-*.ps1            # Scripts cài đặt
│
├── scripts/
│   ├── seed-tmdb-movie.js        # Seed phim từ TMDB
│   ├── seed-comments.js          # Seed bình luận
│   └── seed-ratings.js           # Seed đánh giá
│
├── logs/                         # Log ứng dụng
├── ecosystem.config.js           # Cấu hình PM2
├── .env                          # Biến môi trường (gitignored)
├── .env.example                  # Mẫu biến môi trường
├── server.js                     # Entry point
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### Authentication

```
POST   /api/v1/auth/login              - Đăng nhập
POST   /api/v1/auth/register           - Đăng ký
POST   /api/v1/auth/logout             - Đăng xuất
GET    /api/v1/auth/me                 - Thông tin hiện tại
POST   /api/v1/auth/refresh            - Làm mới token
```

### Movies

```
GET    /api/v1/movies                  - Danh sách phim
GET    /api/v1/movies/:id              - Chi tiết phim
GET    /api/v1/movies?search=...       - Tìm kiếm
GET    /api/v1/movies?category=...     - Lọc thể loại
POST   /api/v1/movies/:id/comments     - Thêm bình luận
```

### Users

```
GET    /api/v1/users/profile           - Profile
PUT    /api/v1/users/profile           - Cập nhật profile
GET    /api/v1/users/favorites         - Danh sách yêu thích
POST   /api/v1/users/favorites/:id     - Thêm vào yêu thích
GET    /api/v1/users/watch-later       - Danh sách xem sau
```

### Admin

```
GET    /api/v1/admin/dashboard/stats   - Thống kê
GET    /api/v1/admin/users             - Danh sách người dùng
PUT    /api/v1/admin/users/:id/role    - Cập nhật quyền
POST   /api/v1/admin/users/:id/ban     - Khóa tài khoản
GET    /api/v1/admin/movies            - Quản lý phim
GET    /api/v1/admin/reports/revenue   - Báo cáo doanh thu
```

---

## 🗄️ Database Schema

**Các bảng chính:**

- `users` - Tài khoản người dùng
- `movies` - Metadata phim
- `episodes` - Tập phim
- `comments` - Bình luận
- `ratings` - Đánh giá
- `subscriptions` - Gói đăng ký
- `payments` - Thanh toán
- `watch_history` - Lịch sử xem
- `watch_later` - Xem sau
- `favorites` - Yêu thích

Chi tiết: `database/`

---

## 🔐 Authentication

### Luồng JWT

```
1. User POST /login với thông tin đăng nhập
2. Backend xác thực mật khẩu & tạo JWT
3. Client lưu token trong localStorage
4. Client gửi token trong Authorization header
5. Middleware xác thực token & gắn user vào request
```

---

## 🔒 Security Features

- ✅ Mã hóa mật khẩu (bcrypt)
- ✅ Xác thực JWT
- ✅ Bảo vệ CORS
- ✅ Giới hạn tần suất
- ✅ Kiểm tra đầu vào
- ✅ Xử lý lỗi
- ✅ Ghi log & giám sát
- ✅ Ngăn chặn SQL injection
- ✅ Bảo vệ XSS

---

## 📊 Performance

- 🚀 Bộ nhớ đệm Redis
- 📦 Nén response
- 🗂️ Đánh index database
- ⚡ Connection pooling
- 🔄 Pattern Async/await

---

## 🐛 Debugging

### Xem Logs

```bash
# Windows
Get-Content logs/combined.log -Wait
Get-Content logs/error.log -Wait

# Linux/Mac
tail -f logs/combined.log
tail -f logs/error.log
```

### Kiểm thử API với cURL hoặc Postman

```bash
# Kiểm tra đăng nhập
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@vaphim.com\",\"password\":\"Abc@12345\"}"

# Kiểm tra endpoint có xác thực (thay <token> bằng JWT thực)
curl -X GET http://localhost:5000/api/v1/admin/users \
  -H "Authorization: Bearer <token>"
```

### Lỗi Database

```bash
# Kiểm tra kết nối MySQL
mysql -u root -p -h localhost

# Xác minh database tồn tại
mysql -u root -p -e "SHOW DATABASES;"

# Kiểm tra cài đặt .env hiện tại
type .env
```

---

## 🛠️ Useful Scripts

```bash
npm run dev                  # Server development (với nodemon)
npm start                    # Server production
npm test                     # Chạy unit tests
npm run test:watch          # Chế độ theo dõi tests
npm run test:coverage       # Báo cáo coverage
npm run lint                # Kiểm tra code style
npm run format              # Format code
npm run seed:tmdb           # Seed dữ liệu phim TMDB
npm run seed:comments       # Seed dữ liệu bình luận
npm run seed:ratings        # Seed dữ liệu đánh giá
```

### Triển khai PM2 (Tùy chọn)

```bash
npm install -g pm2
pm2 start ecosystem.config.js --env production
pm2 logs
pm2 stop all
```

---

## ❓ Troubleshooting

### Database connection error

```bash
mysql -u root -p
cat .env
```

### Port đã được sử dụng

```bash
# Thay đổi PORT trong .env
# Hoặc tắt tiến trình
kill -9 $(lsof -t -i:5000)
```

### Lỗi xác thực JWT

- Kiểm tra JWT_SECRET trong .env
- Kiểm tra token chưa hết hạn
- Kiểm tra định dạng Authorization header: "Bearer <token>"

---

**Version**: 1.0.0  
**Cập nhật lần cuối**: 2026-01-15  
**Trạng thái**: ✅ Sẵn sàng Production
