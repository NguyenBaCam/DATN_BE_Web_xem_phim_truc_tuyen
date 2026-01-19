const Joi = require('joi');

const register = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc'
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'Mật khẩu phải ít nhất 6 ký tự',
    'any.required': 'Mật khẩu là bắt buộc'
  }),
  fullName: Joi.string().min(2).max(100).optional()
});

const login = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc'
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'any.required': 'Mật khẩu là bắt buộc'
  })
});

const forgotPassword = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc'
  })
});

const resetPassword = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'Token là bắt buộc'
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'Mật khẩu phải ít nhất 6 ký tự',
    'any.required': 'Mật khẩu là bắt buộc'
  })
});

const requestOtp = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc'
  })
});

const loginOtp = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc'
  }),
  otp: Joi.string().length(6).required().messages({
    'string.length': 'OTP phải gồm 6 ký tự',
    'any.required': 'OTP là bắt buộc'
  })
});

const verifyEmail = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'Token là bắt buộc'
  })
});

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  requestOtp,
  loginOtp
};
