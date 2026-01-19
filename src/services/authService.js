const { User } = require('../models');
const jwt = require('../utils/jwt');
const emailService = require('./emailService');
const notificationService = require('./notificationService');

/**
 * ĐĂNG KÝ TÀI KHOẢN MỚI
 * ⚠️ QUAN TRỌNG: Luồng đăng ký người dùng mới
 * 
 * LUỒNG XỬ LÝ:
 * 1. Kiểm tra email đã tồn tại trong hệ thống
 * 2. Tạo user mới (password sẽ tự động hash qua beforeCreate hook trong Model)
 * 3. Gửi thông báo chào mừng (không blocking, lỗi chỉ log)
 * 4. Tạo cặp token (access + refresh) cho user
 * 5. Trả về thông tin user và tokens
 * 
 * MAPPING DỮ LIỆU:
 * - Input: { email, password, fullName }
 * - Database: { Email, MatKhau, HoTen }
 * - Output: { user, accessToken, refreshToken }
 * 
 * LƯU Ý:
 * - Password được hash tự động qua bcrypt trong User.beforeCreate
 * - Access token hết hạn sau JWT_EXPIRE (mặc định 7 ngày)
 * - Refresh token hết hạn sau JWT_REFRESH_EXPIRE (mặc định 30 ngày)
 * - User mới mặc định có VaiTro='user', TrangThaiDangKy='free'
 */
exports.register = async ({ email, password, fullName }) => {
  // Bước 1: Kiểm tra email đã tồn tại (unique constraint)
  const existingUser = await User.findOne({ where: { Email: email } });
  if (existingUser) {
    throw new Error('Email đã được sử dụng');
  }

  // Bước 2: Tạo user mới (password tự động hash trong beforeCreate hook)
  const user = await User.create({ Email: email, MatKhau: password, HoTen: fullName });

  // Bước 3: Gửi thông báo chào mừng (async, không chặn luồng chính)
  try {
    await notificationService.notifyWelcome(user.MaNguoiDung, fullName || email);
  } catch (error) {
    // Lỗi thông báo không ảnh hưởng đăng ký
    console.error('Failed to create welcome notification:', error);
  }

  // Bước 4: Tạo JWT tokens
  const accessToken = jwt.generateAccessToken(user);
  const refreshToken = jwt.generateRefreshToken(user);

  return {
    user: {
      id: user.MaNguoiDung,
      email: user.Email,
      fullName: user.HoTen,
      avatar: user.AnhDaiDien,
      phone: user.SoDienThoai,
      role: user.VaiTro,
      subscriptionStatus: user.TrangThaiDangKy,
      subscriptionEndDate: user.NgayKetThucDangKy,
      emailVerified: user.EmailDaXacThuc,
      createdAt: user.NgayTao
    },
    accessToken,
    refreshToken
  };
};

exports.login = async ({ email, password }) => {
  // Tìm user
  const user = await User.findOne({ where: { Email: email } });
  if (!user) {
    throw new Error('Email hoặc mật khẩu không đúng');
  }

  // Kiểm tra mật khẩu
  const isValidPassword = await user.comparePassword(password);
  if (!isValidPassword) {
    throw new Error('Email hoặc mật khẩu không đúng');
  }

  // Kiểm tra user có đang hoạt động
  if (!user.TrangThaiHoatDong) {
    throw new Error('Tài khoản đã bị khóa');
  }

  // Tạo token
  const accessToken = jwt.generateAccessToken(user);
  const refreshToken = jwt.generateRefreshToken(user);

  return {
    user: {
      id: user.MaNguoiDung,
      email: user.Email,
      fullName: user.HoTen,
      avatar: user.AnhDaiDien,
      phone: user.SoDienThoai,
      role: user.VaiTro,
      subscriptionStatus: user.TrangThaiDangKy,
      subscriptionEndDate: user.NgayKetThucDangKy,
      emailVerified: user.EmailDaXacThuc,
      createdAt: user.NgayTao
    },
    accessToken,
    refreshToken
  };
};

// Xác thực access token
exports.verifyToken = (token) => {
  return jwt.verifyAccessToken(token);
};

// Làm mới token sử dụng refresh token
exports.refreshToken = async (refreshToken) => {
  const decoded = jwt.verifyRefreshToken(refreshToken);
  const user = await User.findByPk(decoded.MaNguoiDung || decoded.id);

  if (!user) {
    throw new Error('Người dùng không tồn tại');
  }

  const accessToken = jwt.generateAccessToken(user);
  const newRefreshToken = jwt.generateRefreshToken(user);

  return {
    accessToken,
    refreshToken: newRefreshToken
  };
};

// ===== OTP Login (Demo) =====
exports.requestOtp = async (email) => {
  // For security, don't reveal if email exists
  const user = await User.findOne({ where: { Email: email } });
  if (user) {
    const demoOtp = '123456';
    try {
      await emailService.sendOtpEmail(user, demoOtp);
    } catch (e) {
      console.error('Failed to send OTP email:', e);
    }
  }
  return true;
};

exports.loginOtp = async (email, otp) => {
  // Demo OTP check
  if (otp !== '123456') {
    throw new Error('OTP không đúng');
  }

  const user = await User.findOne({ where: { Email: email } });
  if (!user) {
    throw new Error('Email không tồn tại');
  }

  if (!user.TrangThaiHoatDong) {
    throw new Error('Tài khoản đã bị khóa');
  }

  const accessToken = jwt.generateAccessToken(user);
  const refreshToken = jwt.generateRefreshToken(user);

  return {
    user: {
      id: user.MaNguoiDung,
      email: user.Email,
      fullName: user.HoTen,
      avatar: user.AnhDaiDien,
      phone: user.SoDienThoai,
      role: user.VaiTro,
      subscriptionStatus: user.TrangThaiDangKy,
      subscriptionEndDate: user.NgayKetThucDangKy,
      emailVerified: user.EmailDaXacThuc,
      createdAt: user.NgayTao
    },
    accessToken,
    refreshToken
  };
};