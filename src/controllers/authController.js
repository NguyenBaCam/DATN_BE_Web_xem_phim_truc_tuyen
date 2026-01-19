const authService = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/response');

exports.register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    
    // Kiểm tra dữ liệu đầu vào
    if (!email || !password) {
      return sendError(res, 'Email và mật khẩu là bắt buộc', 400);
    }
    
    const result = await authService.register({ email, password, fullName });
    
    return sendSuccess(res, 'Đăng ký thành công', result, 201);
  } catch (error) {
    console.error('❌ Register error:', error);
    return sendError(res, error.message || 'Lỗi đăng ký', 400);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Kiểm tra dữ liệu đầu vào
    if (!email || !password) {
      return sendError(res, 'Email và mật khẩu là bắt buộc', 400);
    }
    
    const result = await authService.login({ email, password });
    
    return sendSuccess(res, 'Đăng nhập thành công', result);
  } catch (error) {
    console.error('❌ Login error:', error);
    return sendError(res, error.message || 'Lỗi đăng nhập', 401);
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Kiểm tra dữ liệu đầu vào
    if (!email || !password) {
      return sendError(res, 'Email và mật khẩu là bắt buộc', 400);
    }
    
    const result = await authService.login({ email, password });
    
    // Kiểm tra xem user có phải admin không
    if (result.user.role !== 'admin') {
      return sendError(res, 'Bạn không có quyền truy cập trang quản trị', 403);
    }
    
    return sendSuccess(res, 'Đăng nhập admin thành công', result);
  } catch (error) {
    console.error('❌ Admin login error:', error);
    return sendError(res, error.message || 'Lỗi đăng nhập admin', 401);
  }
};

exports.logout = async (req, res) => {
  try {
    // Logic logout nếu cần (invalidate token, etc.)
    return sendSuccess(res, 'Đăng xuất thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    // req.user được set từ protect middleware
    const user = req.user;
    
    if (!user) {
      return sendError(res, 'Không tìm thấy thông tin người dùng', 404);
    }
    
    // Trả về thông tin user (đã được serialize từ middleware)
    return sendSuccess(res, 'Lấy thông tin người dùng thành công', user);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    await authService.forgotPassword(email);
    
    return sendSuccess(res, 'Email đặt lại mật khẩu đã được gửi');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    await authService.resetPassword(token, newPassword);
    
    return sendSuccess(res, 'Đặt lại mật khẩu thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    const result = await authService.refreshToken(refreshToken);
    
    return sendSuccess(res, 'Token đã được làm mới', result);
  } catch (error) {
    return sendError(res, error.message, 401);
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;
    
    await authService.verifyEmail(token);
    
    return sendSuccess(res, 'Email đã được xác thực thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

// OTP login (demo)
exports.requestOtp = async (req, res) => {
  try {
    const { email } = req.body;
    await authService.requestOtp(email);
    return sendSuccess(res, 'OTP đã được gửi đến email nếu tồn tại');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.loginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const result = await authService.loginOtp(email, otp);
    return sendSuccess(res, 'Đăng nhập OTP thành công', result);
  } catch (error) {
    return sendError(res, error.message, 401);
  }
};