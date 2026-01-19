const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

const routes = require('./routes');
const errorMiddleware = require('./middlewares/error.middleware');
const { apiLimiter } = require('./middlewares/rateLimit.middleware');
const { requestLogger, performanceLogger } = require('./utils/requestLogger');
const { paginationMiddleware } = require('./utils/pagination');

const app = express();

// Tin cậy proxy để giới hạn tốc độ & theo dõi IP chính xác
app.set('trust proxy', 1);

// Các middleware - Bảo mật & Nén dữ liệu
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" } // Cho phép tải video từ origin khác
}));
// Cấu hình CORS cho nhiều origin
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:3000', // Cổng React mặc định
  'http://localhost:5174', // Cổng Vite thay thế
  process.env.PRODUCTION_URL // Domain production
].filter(Boolean); // Loại bỏ giá trị không xác định

app.use(cors({
  origin: function (origin, callback) {
    // Cho phép requests không có origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  // Cho phép header tùy chỉnh từ frontend
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-suppress-error-log']
}));

// Nén phản hồi (gzip, deflate, brotli)
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6, // Mức nén 1-9
  threshold: 1024 // Chỉ nén phản hồi > 1KB
}));

// Phục vụ file tĩnh (video tải lên)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Ghi log & Giám sát
app.use(requestLogger); // Log request chuẩn
app.use(performanceLogger); // Log hiệu năng

// Các middleware bổ sung
// Ghi chú: Tránh express-mongo-sanitize/xss-clean do Express 5 getters
// Giới hạn tỷ lệ toàn cầu
app.use(apiLimiter);
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Middleware phân trang (mặc định: 20 mục/trang, tối đa: 100)
app.use(paginationMiddleware(20, 100));

// Kiểm tra trạng thái
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'VaPhim API đang chạy' });
});

// Định tuyến API
app.use('/api/v1', routes);
app.use('/api', routes); // Backward compatibility without /v1

// Xử lý lỗi tổng
app.use(errorMiddleware);

// Xử lý 404 - phải ở cuối cùng
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Không tìm thấy endpoint API'
  });
});

module.exports = app;