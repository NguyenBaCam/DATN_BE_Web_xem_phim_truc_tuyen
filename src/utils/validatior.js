const Joi = require('joi');

// Kiểm tra đăng ký
exports.registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
    'any.required': 'Mật khẩu là bắt buộc'
  }),
  fullName: Joi.string().min(2).max(100).messages({
    'string.min': 'Họ tên phải có ít nhất 2 ký tự',
    'string.max': 'Họ tên không được quá 100 ký tự'
  })
});

// Kiểm tra đăng nhập
exports.loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Kiểm tra bình luận
exports.commentSchema = Joi.object({
  content: Joi.string().min(1).max(1000).required().messages({
    'string.min': 'Bình luận không được để trống',
    'string.max': 'Bình luận không được quá 1000 ký tự',
    'any.required': 'Nội dung bình luận là bắt buộc'
  }),
  parentId: Joi.number().integer().optional()
});

// Kiểm tra đánh giá
exports.ratingSchema = Joi.object({
  rating: Joi.number().min(0).max(10).required().messages({
    'number.min': 'Đánh giá phải từ 0 đến 10',
    'number.max': 'Đánh giá phải từ 0 đến 10',
    'any.required': 'Đánh giá là bắt buộc'
  })
});

// Kiểm tra cập nhật hồ sơ
exports.updateProfileSchema = Joi.object({
  fullName: Joi.string().min(2).max(100),
  phone: Joi.string().pattern(/^[0-9]{10,11}$/).optional().messages({
    'string.pattern.base': 'Số điện thoại không hợp lệ (10-11 số)'
  }),
  avatar: Joi.string().uri().optional()
});

// Validate đổi mật khẩu
exports.changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'Mật khẩu hiện tại là bắt buộc'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu mới phải có ít nhất 6 ký tự',
    'any.required': 'Mật khẩu mới là bắt buộc'
  })
});

// Validate tạo phim
exports.createMovieSchema = Joi.object({
  tmdbId: Joi.number().integer().optional(),
  title: Joi.string().required(),
  originalTitle: Joi.string().optional(),
  overview: Joi.string().optional(),
  posterPath: Joi.string().optional(),
  backdropPath: Joi.string().optional(),
  releaseDate: Joi.date().optional(),
  runtime: Joi.number().integer().optional(),
  genres: Joi.array().optional(),
  countries: Joi.array().optional()
});

// Validate đăng ký gói
exports.subscribeSchema = Joi.object({
  planType: Joi.string().valid('1_month', '3_months', '6_months').required().messages({
    'any.only': 'Gói đăng ký không hợp lệ',
    'any.required': 'Loại gói là bắt buộc'
  })
});

// Validate thanh toán
exports.createPaymentSchema = Joi.object({
  planType: Joi.string().valid('1_month', '3_months', '6_months').required(),
  paymentMethod: Joi.string().valid('vnpay', 'momo', 'bank_transfer').required().messages({
    'any.only': 'Phương thức thanh toán không hợp lệ'
  })
});