const Joi = require('joi');

const create = Joi.object({
  content: Joi.string().min(1).max(1000).required().messages({
    'string.empty': 'Nội dung bình luận không được để trống',
    'string.min': 'Bình luận phải có ít nhất 1 ký tự',
    'string.max': 'Bình luận không được quá 1000 ký tự',
    'any.required': 'Nội dung bình luận là bắt buộc'
  }),
  rating: Joi.number().min(0).max(10).optional().messages({
    'number.min': 'Đánh giá phải từ 0 đến 10',
    'number.max': 'Đánh giá phải từ 0 đến 10'
  }),
  MaBinhLuanCha: Joi.number().integer().optional().messages({
    'number.base': 'ID bình luận cha không hợp lệ',
    'number.integer': 'ID bình luận cha phải là số nguyên'
  })
});

const update = Joi.object({
  content: Joi.string().min(1).max(1000).required().messages({
    'string.empty': 'Nội dung bình luận không được để trống',
    'string.min': 'Bình luận phải có ít nhất 1 ký tự',
    'string.max': 'Bình luận không được quá 1000 ký tự',
    'any.required': 'Nội dung bình luận là bắt buộc'
  })
});

module.exports = { create, update };
