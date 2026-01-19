# 📌 GHI CHÚ QUAN TRỌNG - VAPHIM BACKEND

> **Cập nhật lần cuối**: 15/01/2026  
> **Tài liệu này chứa các thông tin QUAN TRỌNG về kiến trúc, logic và lưu ý đặc biệt của dự án**

---

## 🔴 CÁC ĐIỂM QUAN TRỌNG NHẤT

### 1. ⚠️ DATABASE - SCHEMA TIẾNG VIỆT

**QUAN TRỌNG**: Database sử dụng **TIẾNG VIỆT KHÔNG DẤU** cho tên bảng và cột!

#### Mapping Chính:

```javascript
// Database (Vietnamese)     →    API/Frontend (English)
MaNguoiDung                 →    id / userId
Email                       →    email
MatKhau                     →    password
HoTen                       →    fullName
VaiTro                      →    role
TrangThaiDangKy             →    subscriptionStatus
MaPhim                      →    id / movieId
TieuDe                      →    title
TomTat                      →    overview
LoaiPhim                    →    type (single/series)
```

#### Lý do sử dụng Tiếng Việt:

- ✅ Dễ đọc và maintain cho đội ngũ Việt Nam
- ✅ Tránh nhầm lẫn với tên cột tiếng Anh
- ✅ Phù hợp với quy chuẩn dự án Việt Nam
- ⚠️ Cần mapping layer giữa Database và API

#### File Mapping Quan Trọng:

- `src/services/movieService.js` - mapMovie(), mapEpisode()
- `src/services/paymentService.js` - mapPayment()
- `src/services/authService.js` - register(), login() responses

---

### 2. 🔐 XÁC THỰC & PHÂN QUYỀN

#### Luồng Authentication:

```
┌─────────────────────────────────────────────────────────┐
│ CLIENT                                                  │
├─────────────────────────────────────────────────────────┤
│ 1. POST /api/v1/auth/login                             │
│    { email, password }                                  │
│                                                         │
│ 2. Nhận response                                        │
│    { user, accessToken, refreshToken }                 │
│                                                         │
│ 3. Lưu tokens vào localStorage                         │
│                                                         │
│ 4. Gửi requests với header:                            │
│    Authorization: Bearer <accessToken>                 │
└─────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────┐
│ SERVER                                                  │
├─────────────────────────────────────────────────────────┤
│ Middleware: auth.middleware.js                         │
│                                                         │
│ protect() - Bắt buộc đăng nhập                         │
│ ├─ Trích xuất token từ Authorization header            │
│ ├─ Verify token với JWT_SECRET                         │
│ ├─ Decode payload → req.user                           │
│ └─ next() hoặc 401 error                               │
│                                                         │
│ optionalAuth() - Không bắt buộc                        │
│ ├─ Nếu có token hợp lệ → req.user = decoded            │
│ ├─ Nếu không có/invalid → req.user = null              │
│ └─ Luôn next() (không fail)                            │
│                                                         │
│ authorize(['admin']) - Kiểm tra role                   │
│ ├─ Kiểm tra req.user.role                              │
│ └─ next() hoặc 403 error                               │
└─────────────────────────────────────────────────────────┘
```

#### JWT Token Structure:

```javascript
// Access Token (Expires: 7 days)
{
  MaNguoiDung: 1,
  id: 1,
  Email: "user@example.com",
  email: "user@example.com",
  VaiTro: "user",
  role: "user",
  iat: 1234567890,
  exp: 1234567890
}

// Refresh Token (Expires: 30 days)
{
  id: 1,
  iat: 1234567890,
  exp: 1234567890
}
```

#### File Quan Trọng:

- `src/middlewares/auth.middleware.js` - protect(), optionalAuth()
- `src/middlewares/role.middleware.js` - authorize()
- `src/services/authService.js` - register(), login(), refreshToken()
- `src/utils/jwt.js` - generateAccessToken(), verifyAccessToken()

---

### 3. 💰 LUỒNG THANH TOÁN (PAYMENT FLOW)

```
┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 1: USER CHỌN GÓI                                           │
├─────────────────────────────────────────────────────────────────┤
│ Frontend → POST /api/v1/payments                                │
│ Body: {                                                         │
│   planType: '1_month' | '3_months' | '6_months',              │
│   paymentMethod: 'vnpay' | 'momo' | 'zalopay',                │
│   couponCode?: 'SUMMER2026'                                    │
│ }                                                               │
└─────────────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 2: SERVER XỬ LÝ                                            │
├─────────────────────────────────────────────────────────────────┤
│ paymentService.createPayment():                                 │
│                                                                 │
│ 1. Validate plan type từ PLANS constant                        │
│    PLANS = {                                                    │
│      '1_month': { price: 70000, duration: 1 },                │
│      '3_months': { price: 180000, duration: 3 },              │
│      '6_months': { price: 300000, duration: 6 }               │
│    }                                                            │
│                                                                 │
│ 2. ⚠️ Validate GIÁ từ server (KHÔNG tin frontend)              │
│    expectedPrice = PLANS[planType].price                       │
│                                                                 │
│ 3. Áp dụng coupon (nếu có)                                     │
│    finalAmount = expectedPrice - discount                      │
│                                                                 │
│ 4. Tạo Payment record (status: 'pending')                      │
│    - MaGiaoDich: unique transaction ID                         │
│    - DiaChiIP: IP tracking                                     │
│    - ThongTinTrinh: User agent                                 │
│    - GhiChu: Coupon info                                       │
│                                                                 │
│ 5. Generate Payment URL cho gateway                            │
│    if (vnpay) → generateVNPayUrl()                            │
│    if (momo) → generateMomoUrl()                              │
│    if (zalopay) → generateZaloPayUrl()                        │
│                                                                 │
│ Response: { payment, paymentUrl }                              │
└─────────────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 3: USER THANH TOÁN                                         │
├─────────────────────────────────────────────────────────────────┤
│ Frontend redirect user đến paymentUrl                           │
│ User thực hiện thanh toán trên VNPay/Momo/ZaloPay              │
└─────────────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 4: GATEWAY CALLBACK                                        │
├─────────────────────────────────────────────────────────────────┤
│ Payment Gateway → GET /api/v1/payments/vnpay/callback          │
│                                                                 │
│ Query params: {                                                 │
│   vnp_ResponseCode: '00' (success) | other (fail),            │
│   vnp_TransactionNo: transaction ID,                           │
│   vnp_SecureHash: signature để verify                          │
│ }                                                               │
│                                                                 │
│ Server verify:                                                  │
│ 1. ⚠️ Validate vnp_SecureHash với VNPAY_HASH_SECRET            │
│ 2. Kiểm tra vnp_ResponseCode                                   │
│ 3. Update Payment status:                                      │
│    - '00' → status = 'completed'                               │
│    - other → status = 'failed'                                 │
│ 4. Nếu success → Activate Subscription                         │
│    subscriptionService.activateSubscription()                  │
└─────────────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 5: ACTIVATE SUBSCRIPTION                                   │
├─────────────────────────────────────────────────────────────────┤
│ subscriptionService.activateSubscription():                     │
│                                                                 │
│ 1. Tạo/Update Subscription record                              │
│    - NgayBatDau: now                                           │
│    - NgayKetThuc: now + plan.duration months                   │
│    - TrangThai: 'active'                                       │
│                                                                 │
│ 2. Update User record                                           │
│    - TrangThaiDangKy: 'basic' | 'premium'                     │
│    - NgayKetThucDangKy: subscription end date                  │
│    - MaGoiDichVu: plan ID                                      │
│                                                                 │
│ 3. Send notification                                            │
│    notificationService.notifySubscriptionActivated()           │
│                                                                 │
│ 4. Redirect user về success page                               │
└─────────────────────────────────────────────────────────────────┘
```

#### Payment Status Flow:

```
pending → completed (thanh toán thành công)
pending → failed (thanh toán thất bại)
pending → cancelled (user hủy)
completed → refunded (hoàn tiền)
```

#### File Quan Trọng:

- `src/services/paymentService.js` - createPayment(), verifyVNPayCallback()
- `src/services/subscriptionService.js` - activateSubscription()
- `src/controllers/paymentController.js` - vnpayCallback()

---

### 4. 🎬 LUỒNG LẤY PHIM (MOVIE FLOW)

```
┌──────────────────────────────────────────────────────────┐
│ CLIENT REQUEST                                           │
├──────────────────────────────────────────────────────────┤
│ GET /api/v1/movies?page=1&limit=20&genre=action         │
└──────────────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────┐
│ MIDDLEWARE PIPELINE                                      │
├──────────────────────────────────────────────────────────┤
│ 1. paginationMiddleware() → req.pagination               │
│    { page: 1, limit: 20, offset: 0 }                    │
│                                                          │
│ 2. optionalAuth() → req.user (nếu có token)             │
└──────────────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────┐
│ CONTROLLER                                               │
├──────────────────────────────────────────────────────────┤
│ movieController.getMovies()                              │
│ → movieService.getMovies()                               │
└──────────────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────┐
│ SERVICE LAYER - movieService.js                          │
├──────────────────────────────────────────────────────────┤
│ getMovies({ page, limit, genre, country, year, sort }): │
│                                                          │
│ 1. Build WHERE clause                                    │
│    where = { TrangThaiHoatDong: true }                  │
│    if (type) where.LoaiPhim = type                      │
│    if (year) where.NgayPhatHanh LIKE '%{year}%'         │
│                                                          │
│ 2. Build ORDER BY                                        │
│    if (sort === 'popular') → DoPhoBien DESC             │
│    if (sort === 'rating') → DiemDanhGia DESC            │
│    if (sort === 'latest') → NgayTao DESC                │
│                                                          │
│ 3. Include associations                                  │
│    include: [                                            │
│      { model: Genre, as: 'TheLoai' },                   │
│      { model: Episode, as: 'TapPhim' }                  │
│    ]                                                     │
│                                                          │
│ 4. Execute query                                         │
│    Movie.findAndCountAll({ where, order, include })     │
│                                                          │
│ 5. ⚠️ MAP DATA: Vietnamese → English                     │
│    movies.map(mapMovie)                                  │
│                                                          │
│ 6. Return paginated response                            │
│    { items, total, page, totalPages, hasMore }          │
└──────────────────────────────────────────────────────────┘
```

#### Mapping Logic (mapMovie):

```javascript
// Input (từ Database - Tiếng Việt)
{
  MaPhim: 1,
  TieuDe: "Deadpool & Wolverine",
  TomTat: "Wade Wilson đang sống...",
  LoaiPhim: "movie",
  SoTapPhim: 0,
  SoMua: 0,
  TapPhim: [{ SoTapPhim: 1, SoMua: 1 }, ...]
}

// Output (API Response - Tiếng Anh)
{
  id: 1,
  title: "Deadpool & Wolverine",
  overview: "Wade Wilson đang sống...",
  type: "movie",
  numberOfEpisodes: 10, // Calculated from TapPhim
  numberOfSeasons: 1,   // Calculated from TapPhim
  episodes: [{ episodeNumber: 1, seasonNumber: 1 }, ...]
}
```

#### File Quan Trọng:

- `src/services/movieService.js` - getMovies(), mapMovie(), mapEpisode()
- `src/models/Movie.js` - Model definition
- `src/models/index.js` - Associations

---

### 5. 🔄 ASSOCIATIONS (QUAN HỆ GIỮA CÁC BẢNG)

#### Định nghĩa trong `src/models/index.js`:

```javascript
// 1. USER - COMMENT (1-N)
User.hasMany(Comment, {
  foreignKey: "MaNguoiDung",
  as: "BinhLuan",
});
Comment.belongsTo(User, {
  foreignKey: "MaNguoiDung",
  as: "NguoiDung",
});

// 2. USER - RATING (1-N)
User.hasMany(Rating, {
  foreignKey: "MaNguoiDung",
  as: "DanhGia",
});

// 3. MOVIE - EPISODE (1-N)
Movie.hasMany(Episode, {
  foreignKey: "MaPhim",
  as: "TapPhim",
});
Episode.belongsTo(Movie, {
  foreignKey: "MaPhim",
  as: "Phim",
});

// 4. MOVIE - GENRE (N-N) - Không có bảng trung gian
// ⚠️ QUAN TRỌNG: Dùng JSON array trong cột DanhSachTheLoai
// Lý do: Đơn giản hóa queries, dễ sync với API
Movie.belongsToMany(Genre, {
  through: "phim_theloai",
  foreignKey: "MaPhim",
  otherKey: "MaTheLoai",
  as: "TheLoai",
});

// 5. USER - SUBSCRIPTION (1-N)
User.hasMany(Subscription, {
  foreignKey: "MaNguoiDung",
  as: "DangKy",
});

// 6. SUBSCRIPTION - PAYMENT (1-N)
Subscription.hasMany(Payment, {
  foreignKey: "MaDangKy",
  as: "ThanhToan",
});
```

#### Cách Include trong Queries:

```javascript
// Lấy Movie với Episodes và Genres
Movie.findOne({
  where: { MaPhim: 1 },
  include: [
    {
      model: Episode,
      as: "TapPhim",
      where: { TrangThaiHoatDong: true },
    },
    {
      model: Genre,
      as: "TheLoai",
      through: { attributes: [] }, // Ẩn bảng trung gian
    },
  ],
});

// Lấy User với Subscription hiện tại
User.findOne({
  where: { MaNguoiDung: 1 },
  include: [
    {
      model: Subscription,
      as: "DangKy",
      where: { TrangThai: "active" },
      required: false, // LEFT JOIN
    },
  ],
});
```

---

### 6. 🔒 BIẾN MÔI TRƯỜNG QUAN TRỌNG

#### File: `.env`

```env
# ⚠️ BẮT BUỘC - Server sẽ fail nếu thiếu
JWT_SECRET=your_super_secret_key_minimum_32_characters
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=vaphim_db

# ⚠️ QUAN TRỌNG CHO PRODUCTION
NODE_ENV=production
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Payment Gateways (cần có ít nhất 1)
VNPAY_TMN_CODE=your_vnpay_code
VNPAY_HASH_SECRET=your_vnpay_secret
VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html

# Frontend URL (cho CORS)
FRONTEND_URL=http://localhost:5173

# Optional nhưng nên có
REDIS_HOST=localhost
REDIS_PORT=6379
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

#### Validation trong `server.js`:

```javascript
const requiredEnvVars = [
  "JWT_SECRET",
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
];
// Server sẽ tự động exit nếu thiếu bất kỳ biến nào
```

---

### 7. 🚨 LỖI THƯỜNG GẶP & CÁCH FIX

#### Lỗi 1: "Token không hợp lệ"

```
Nguyên nhân: JWT_SECRET không khớp hoặc token expired
Fix:
1. Kiểm tra JWT_SECRET trong .env
2. Kiểm tra token expiry time
3. Xóa localStorage và login lại
```

#### Lỗi 2: "Email đã được sử dụng"

```
Nguyên nhân: Email đã tồn tại trong database
Fix:
1. Kiểm tra NGUOIDUNG table
2. Dùng email khác hoặc xóa user cũ
```

#### Lỗi 3: "Sequelize Error: Unknown column 'title'"

```
Nguyên nhân: Code dùng tên tiếng Anh nhưng DB là tiếng Việt
Fix:
1. Luôn dùng tên tiếng Việt trong queries (TieuDe, not title)
2. Mapping chỉ ở service layer, không ở model
```

#### Lỗi 4: "Payment verification failed"

```
Nguyên nhân: VNPAY_HASH_SECRET sai hoặc params bị thay đổi
Fix:
1. Kiểm tra VNPAY_HASH_SECRET
2. Không được modify query params từ callback URL
3. Verify signature theo đúng algorithm VNPay
```

#### Lỗi 5: "Cannot read property 'TapPhim' of null"

```
Nguyên nhân: Movie không có episodes nhưng code assume có
Fix:
1. Luôn kiểm tra m.TapPhim && Array.isArray(m.TapPhim)
2. Sử dụng optional chaining: m.TapPhim?.length
```

---

### 8. 📝 CODING STANDARDS

#### 1. Naming Convention:

```javascript
// Database fields - Tiếng Việt PascalCase
MaNguoiDung, TieuDe, TomTat, NgayTao

// API response - English camelCase
userId, title, overview, createdAt

// Variables - camelCase
const movieData = await Movie.findOne();
const userId = req.user.MaNguoiDung;

// Constants - UPPER_SNAKE_CASE
const PLANS = { ... };
const MAX_FILE_SIZE = 10 * 1024 * 1024;
```

#### 2. Error Handling:

```javascript
// ✅ ĐÚNG
try {
  const user = await User.findByPk(id);
  if (!user) {
    throw new Error("Không tìm thấy người dùng");
  }
  return user;
} catch (error) {
  console.error("Error in getUser:", error);
  throw error; // Re-throw để controller xử lý
}

// ❌ SAI
try {
  const user = await User.findByPk(id);
  return user; // Không check null
} catch (error) {
  return null; // Mất thông tin lỗi
}
```

#### 3. Async/Await:

```javascript
// ✅ ĐÚNG
const result = await Promise.all([Movie.findAll(), Genre.findAll()]);

// ❌ SAI (Sequential)
const movies = await Movie.findAll();
const genres = await Genre.findAll();
```

#### 4. Mapping Functions:

```javascript
// ✅ ĐÚNG - Tách riêng helper function
const mapMovie = (movie) => {
  const m = movie.toJSON ? movie.toJSON() : movie;
  return {
    id: m.MaPhim,
    title: m.TieuDe,
    // ...
  };
};

// ❌ SAI - Mapping trực tiếp trong controller
res.json({
  id: movie.MaPhim,
  title: movie.TieuDe,
});
```

---

### 9. 🔧 MAINTENANCE TASKS

#### Daily:

- [ ] Check logs/error.log for errors
- [ ] Monitor payment callbacks
- [ ] Check Redis connection status

#### Weekly:

- [ ] Review database size
- [ ] Clean up old payment records (pending > 7 days)
- [ ] Check subscription expiry

#### Monthly:

- [ ] Update TMDB data
- [ ] Review and optimize slow queries
- [ ] Backup database
- [ ] Review security logs

---

### 10. 📚 DOCUMENTS REFERENCE

#### API Documentation:

- Xem: `README.md` section "API Endpoints"
- Postman Collection: (TODO: tạo collection)

#### Database Schema:

- File: `database/schema.sql`
- Docs: `database/SCHEMA.md`

#### Models Relationships:

- File: `src/models/index.js`
- Diagram: (TODO: tạo ERD diagram)

---

## 🆘 SUPPORT & CONTACT

- **Developer**: VaPhim Team
- **Email**: support@vaphim.com
- **Docs**: [README.md](./README.md)

---

**⚠️ LƯU Ý CUỐI CÙNG:**

1. **KHÔNG BAO GIỜ** commit file `.env` lên Git
2. **LUÔN LUÔN** validate input từ client
3. **BẮT BUỘC** mapping dữ liệu giữa DB (Tiếng Việt) và API (Tiếng Anh)
4. **KIỂM TRA KỸ** payment callback signature
5. **BACKUP** database thường xuyên

---

_Document này sẽ được cập nhật liên tục khi có thay đổi quan trọng._
