// Tạo và xác thực JWT token
const jwt = require('jsonwebtoken');

exports.generateAccessToken = (user) => {
  const accessExpire = process.env.JWT_EXPIRE || process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      MaNguoiDung: user.MaNguoiDung || user.id,
      id: user.MaNguoiDung || user.id,
      Email: user.Email || user.email,
      email: user.Email || user.email,
      VaiTro: user.VaiTro || user.role,
      role: user.VaiTro || user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: accessExpire }
  );
};

exports.generateRefreshToken = (user) => {
  const refreshExpire = process.env.JWT_REFRESH_EXPIRE || process.env.JWT_REFRESH_EXPIRES_IN || '30d';
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: refreshExpire }
  );
};

exports.verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

exports.verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

// Hàm tiện ích phản hồi - src/utils/response.js
exports.sendSuccess = (res, message, data = null, statusCode = 200) => {
  const response = {
    success: true,
    message
  };

  if (data) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

exports.sendError = (res, message, statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};