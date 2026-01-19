const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response');

const { authorize } = require('./role.middleware');

/**
 * MIDDLEWARE XÁC THỰC BẮT BUỘC
 * ⚠️ QUAN TRỌNG: Middleware này bảo vệ các route yêu cầu đăng nhập
 * 
 * LUỒNG XỬ LÝ:
 * 1. Trích xuất JWT token từ Authorization header (format: "Bearer <token>")
 * 2. Kiểm tra token có tồn tại không
 * 3. Xác thực JWT_SECRET đã được cấu hình
 * 4. Verify token với JWT_SECRET
 * 5. Gán thông tin user vào req.user để các middleware/controller tiếp theo sử dụng
 * 
 * TOKEN PAYLOAD bao gồm:
 * - MaNguoiDung/id: ID người dùng
 * - Email/email: Email người dùng  
 * - VaiTro/role: Vai trò (admin/user)
 * 
 * LƯU Ý:
 * - Token hết hạn hoặc không hợp lệ sẽ trả về lỗi 401
 * - Không có token sẽ trả về lỗi 401
 * - Sau khi xác thực thành công, req.user chứa payload đã decoded
 */
exports.protect = async (req, res, next) => {
  try {
    let token;
    // Bước 1: Trích xuất token từ header Authorization
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Bước 2: Kiểm tra token tồn tại
    if (!token) {
      return sendError(res, 'Bạn chưa đăng nhập', 401);
    }

    // Bước 3: Kiểm tra cấu hình JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET is not configured');
      return sendError(res, 'Server configuration error', 500);
    }

    // Bước 4: Verify và decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Bước 5: Gán user vào request
    req.user = decoded;
    next();
  } catch (error) {
    // Token không hợp lệ, hết hạn, hoặc sai chữ ký
    return sendError(res, 'Token không hợp lệ', 401);
  }
};

/**
 * Xác thực tùy chọn - cho phép request tiếp tục có hoặc không có auth
 * Nếu có token hợp lệ, user được gán vào req.user
 * Nếu không có token hoặc token không hợp lệ, request vẫn tiếp tục
 */
exports.optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
      } catch (error) {
        // Token không hợp lệ nhưng không fail - vì là optional
        req.user = null;
      }
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    // Ngay cả khi có lỗi, vẫn tiếp tục không cần xác thực
    req.user = null;
    next();
  }
};

// Export lại middleware phân quyền theo role
exports.authorize = authorize;