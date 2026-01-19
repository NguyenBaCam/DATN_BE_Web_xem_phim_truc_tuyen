const rateLimit = require('express-rate-limit');

// Cho phép tắt rate limit ngoài môi trường production
const isProd = process.env.NODE_ENV === 'production';
const rateLimitEnabled = process.env.RATE_LIMIT_ENABLED === 'true' || isProd;
const noopLimiter = (_req, _res, next) => next();

if (!rateLimitEnabled) {
  exports.apiLimiter = noopLimiter;
  exports.authLimiter = noopLimiter;
  exports.commentLimiter = noopLimiter;
  return;
}

const buildLimiter = (options) => rateLimit({
  standardHeaders: true,
  legacyHeaders: false,
  ...options,
});

// Rate limiter chung cho API
exports.apiLimiter = buildLimiter({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60 * 1000, // 1 phút
  max: async (req) => {
    // User đã đăng nhập: giới hạn cao hơn
    if (req.user && req.user.MaNguoiDung) {
      return parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 500;
    }
    // User ẩn danh: giới hạn thấp hơn
    return 100;
  },
  skip: (req) => {
    // Bỏ qua rate limit cho health check
    return req.path === '/health';
  },
  message: {
    success: false,
    message: 'Quá nhiều yêu cầu, vui lòng thử lại sau'
  }
});

// Rate limiter cho xác thực (có thể tùy chỉnh qua biến môi trường)
exports.authLimiter = buildLimiter({
  windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // mặc định 15 phút
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 50, // tăng giới hạn để giảm lỗi 429
  message: {
    success: false,
    message: 'Quá nhiều lần đăng nhập, vui lòng thử lại sau'
  }
});

// Rate limiter cho bình luận
exports.commentLimiter = buildLimiter({
  windowMs: parseInt(process.env.COMMENT_RATE_LIMIT_WINDOW_MS, 10) || 1 * 60 * 1000, // 1 phút
  max: parseInt(process.env.COMMENT_RATE_LIMIT_MAX, 10) || 5, // 5 bình luận mỗi phút
  message: {
    success: false,
    message: 'Bạn đang bình luận quá nhanh, vui lòng chờ một chút'
  }
});