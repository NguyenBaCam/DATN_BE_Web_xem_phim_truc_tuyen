# 📺 VaPhim Backend - Cấu Trúc Dự Án

**Ngày cập nhật:** 07/01/2026  
**Phiên bản:** 1.0.0  
**Tác vụ cuối cùng:** Kiểm tra, dọn dẹp và chuẩn hóa dự án

---

## 📁 Cấu Trúc Thư Mục

```
vaphim-backend/
├── 📄 server.js                    # Entry point chính
├── 📄 ecosystem.config.js          # PM2 config
├── 📄 package.json                 # Dependencies
│
├── src/
│   ├── app.js                      # Express app setup
│   ├── config/                     # Cấu hình
│   │   ├── database.js
│   │   ├── redis.js
│   │   ├── cloudinary.js
│   │   └── index.js
│   │
│   ├── controllers/                # Request handlers (21 files)
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── movieController.js
│   │   ├── userController.js
│   │   ├── paymentController.js
│   │   ├── subscriptionController.js
│   │   ├── commentController.js
│   │   ├── ratingController.js
│   │   └── ... (13 files khác)
│   │
│   ├── routes/                     # API routes (19 files)
│   │   ├── index.js
│   │   ├── auth.routes.js
│   │   ├── admin.routes.js
│   │   ├── movie.routes.js
│   │   ├── payment.routes.js
│   │   └── ... (14 files khác)
│   │
│   ├── services/                   # Business logic (24 files)
│   │   ├── authService.js
│   │   ├── movieService.js
│   │   ├── paymentService.js
│   │   ├── subscriptionService.js
│   │   ├── adminService.js
│   │   ├── cacheService.js          # Redis cache
│   │   ├── emailService.js
│   │   ├── notificationService.js
│   │   └── ... (16 files khác)
│   │
│   ├── models/                     # Sequelize ORM (19 files)
│   │   ├── index.js                # Model associations
│   │   ├── User.js
│   │   ├── Movie.js
│   │   ├── Episode.js
│   │   ├── Comment.js
│   │   ├── Payment.js
│   │   └── ... (13 files khác)
│   │
│   ├── middlewares/                # Express middlewares (7 files)
│   │   ├── auth.middleware.js      # JWT & role-based
│   │   ├── error.middleware.js
│   │   ├── upload.middleware.js    # Multer config
│   │   ├── rateLimit.middleware.js
│   │   ├── cors.middleware.js
│   │   ├── validation.middleware.js
│   │   └── role.middleware.js
│   │
│   ├── validators/                 # Joi schemas (4 files)
│   │   ├── auth.validator.js
│   │   ├── comment.validator.js
│   │   ├── rating.validator.js
│   │   └── [user.validator.js] ❌ XÓA
│   │
│   ├── utils/                      # Utility functions (7 files)
│   │   ├── helpers.js
│   │   ├── jwt.js
│   │   ├── logger.js               # Winston
│   │   ├── pagination.js
│   │   ├── requestLogger.js        # Morgan
│   │   ├── validatior.js           # Joi schemas (duplicated)
│   │   └── response.js
│   │
│   └── socket/                     # WebSocket (Socket.io)
│       └── index.js
│
├── database/
│   ├── 📄 schema_final_tiengviet.sql   ✅ MỚI (v3.0)
│   ├── 📄 schema_final_english.sql     ✅ MỚI (v3.0)
│   ├── 📄 [schema_tiengviet.sql]       ❌ XÓA (cũ)
│   ├── 📄 [schema_english_3nf.sql]     ❌ XÓA (cũ)
│   ├── migrations/                     # 19 migration files
│   ├── seed_data.sql
│   ├── queries_advanced.sql
│   ├── run-migrations.js
│   └── setup-db-*.ps1
│
├── scripts/
│   ├── analytics-cli.js
│   ├── migrate-activity-log.js
│   └── sync-countries.js
│
├── uploads/
│   ├── images/
│   └── videos/
│
├── logs/                           # Application logs (Winston)
│   ├── error.log
│   └── combined.log
│
└── .env / .env.example             # Environment variables
```

---

## ✅ File Đã Dịch Sang Tiếng Việt

### Core Files

- ✅ `src/app.js` - Express middleware configuration
- ✅ `server.js` - Server initialization

### Utilities

- ✅ `src/utils/helpers.js` - Random, slug, format functions
- ✅ `src/utils/pagination.js` - Pagination utilities
- ✅ `src/utils/logger.js` - Winston logger configuration
- ✅ `src/utils/requestLogger.js` - Morgan request logging
- ✅ `src/utils/validatior.js` - Joi validation schemas
- ✅ `src/utils/jwt.js` - JWT token utilities

### Routes (tất cả 19 files)

- ✅ `src/routes/auth.routes.js`
- ✅ `src/routes/admin.routes.js`
- ✅ `src/routes/movie.routes.js`
- ✅ `src/routes/payment.routes.js`
- ✅ `src/routes/subscription.routes.js`
- ✅ và 14 files khác

### Services (24 files)

- ✅ `src/services/authService.js`
- ✅ `src/services/movieService.js`
- ✅ `src/services/paymentService.js`
- ✅ `src/services/subscriptionService.js`
- ✅ `src/services/adminService.js`
- ✅ `src/services/cacheService.js`
- ✅ `src/services/notificationService.js`
- ✅ `src/services/commentService.js`
- ✅ `src/services/categoryService.js`
- ✅ `src/services/episodeService.js`
- ✅ `src/services/favoriteService.js`
- ✅ `src/services/genreService.js`
- ✅ `src/services/planService.js`
- ✅ `src/services/phimAPIService.js`
- ✅ và 10 files khác

### Controllers

- ✅ `src/controllers/authController.js`
- ✅ `src/controllers/planController.js`
- ✅ `src/controllers/adminController.js`
- ✅ `src/controllers/adminPaymentController.js`
- ✅ `src/controllers/adminNotificationController.js`

### Models

- ✅ `src/models/index.js` - All associations
- ✅ `src/models/Episode.js`
- ✅ `src/models/Rating.js`

### Config & Middlewares

- ✅ `src/config/cloudinary.js`
- ✅ `src/config/redis.js`
- ✅ `src/middlewares/upload.middleware.js`
- ✅ `src/middlewares/rateLimit.middleware.js`
- ✅ `src/middlewares/error.middleware.js`
- ✅ `src/middlewares/auth.middleware.js`

---

## ❌ File Đã Xóa (Không Sử Dụng)

### 1. **File Debug/Test**

- `tmp-debug-admin-notif.js` - File debug riêng lẻ, không sử dụng trong code

### 2. **Services Chưa Sử Dụng**

- `src/services/hybridMovieService.js` - Không được import ở bất kỳ đâu

### 3. **Validators Dư Thừa**

- `src/validators/user.validator.js` - Không được sử dụng (user validation trong auth.validator.js)

### 4. **Schema Cũ (Thay thế bằng v3.0)**

- `database/schema_tiengviet.sql` → `schema_final_tiengviet.sql`
- `database/schema_english_3nf.sql` → `schema_final_english.sql`
- `database/update_user_nguyenbacam21.sql` - File test cá nhân

---

## 🗄️ Database Schema (v3.0 - 07/01/2026)

### 18 Bảng Chính

1. **users** - User management với subscription tracking
2. **countries** - Danh sách quốc gia
3. **genres** - Thể loại phim
4. **actors** - Danh sách diễn viên
5. **directors** - Danh sách đạo diễn
6. **categories** - Thể loại nội dung
7. **movies** - Thông tin phim (với streaming fields)
8. **episodes** - Các tập phim (cho series)
9. **comments** - Bình luận người dùng
10. **ratings** - Đánh giá phim
11. **watch_history** - Lịch sử xem phim
12. **favorites** - Danh sách yêu thích
13. **watch_later** - Danh sách xem sau
14. **plans** - Gói subscription
15. **subscriptions** - User subscriptions
16. **payments** - Payment history (VNPay, Momo, Zalopay)
17. **notifications** - System notifications
18. **activity_logs** - Activity tracking

### 4 Bảng Quan Hệ (Many-to-Many)

- movie_genres
- movie_countries
- movie_actors
- movie_directors

**Mới bổ sung:**

- Subscription status tracking
- Payment gateway tracking fields
- Streaming fields (link_embed, link_m3u8)
- Notification status & priority
- Activity log tracking

---

## 📦 Dependencies Chính

### Production

```json
{
  "express": "^5.2.1",
  "sequelize": "^6.37.7",
  "mysql2": "^3.15.3",
  "redis": "^5.10.0",
  "ioredis": "^5.8.2",
  "socket.io": "^4.8.1",
  "jsonwebtoken": "^9.0.3",
  "bcryptjs": "^3.0.3",
  "joi": "^18.0.2",
  "axios": "^1.13.2",
  "cloudinary": "^2.8.0",
  "multer": "^2.0.2",
  "nodemailer": "^7.0.11",
  "winston": "^3.19.0",
  "morgan": "^1.10.1",
  "helmet": "^8.1.0",
  "cors": "^2.8.5",
  "compression": "^1.8.1"
}
```

### Development

- nodemon, jest, prettier, eslint, supertest

---

## 🎯 Main Features

### ✅ Authentication & Authorization

- JWT-based auth
- Role-based middleware (admin, user)
- Email verification
- Refresh tokens

### ✅ Payment Gateway

- VNPay integration
- Momo integration
- ZaloPay integration
- Payment tracking & history

### ✅ Subscription System

- Multiple plans (Free, Basic, Premium, VIP)
- Auto-renewal support
- Plan management (admin)

### ✅ Movie Streaming

- Single movies & Series support
- HLS streaming (M3U8)
- Embed streaming
- Watch history tracking

### ✅ User Interaction

- Comments & Replies
- Movie ratings
- Favorites & Watch Later lists
- Activity logging

### ✅ Real-time Features

- Socket.io integration
- Live notifications
- Real-time comments & ratings

### ✅ Admin Dashboard

- User management
- Movie management
- Payment analytics
- Subscription statistics
- Comment moderation

### ✅ Caching & Performance

- Redis caching
- Request limiting
- Response compression

---

## 📝 npm Scripts

```bash
npm start              # Production mode
npm run dev           # Development mode (nodemon)
npm test              # Run jest tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
npm run lint          # ESLint check
npm run format        # Prettier format
npm run seed:tmdb     # Seed TMDB movies
npm run seed:comments # Seed test comments
npm run seed:ratings  # Seed test ratings
```

---

## 🚀 Deployment

### PM2 Configuration

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Environment Setup

- Copy `.env.example` → `.env`
- Set: DATABASE_URL, JWT_SECRET, REDIS_URL, TMDB_API_KEY
- Set: CLOUDINARY*\*, VNPAY*_, MOMO\__, ZALOPAY\_\*

### Database Migration

```bash
# Run migrations
node database/run-migrations.js

# Seed data (optional)
npm run seed:tmdb
```

---

## ✨ Hiện Trạng Dự Án

### ✅ Hoàn thành

- Tất cả comments dịch sang tiếng Việt
- Database schema v3.0 (tiếng Việt & English)
- Các file không sử dụng đã xóa
- Code structure chuẩn MVC

### ⚠️ Cần chú ý

- API documentation (Swagger/OpenAPI) chưa có
- Unit tests chưa đầy đủ
- Load testing chưa thực hiện
- Security audit chưa hoàn thành

---

## 📞 Liên Hệ & Hỗ Trợ

- **API Base URL:** `http://localhost:3000/api/v1`
- **Socket.io:** `ws://localhost:3000`
- **Admin Panel:** [Cần xác định]

---

_Last updated: 07/01/2026_
