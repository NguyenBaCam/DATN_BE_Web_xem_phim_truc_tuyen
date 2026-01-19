const commentService = require('../services/commentService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getComments = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const result = await commentService.getComments(MaPhim, parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy bình luận thành công', {
      data: result.comments,
      pagination: result.pagination
    });
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.createComment = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    const { content, MaBinhLuanCha, rating } = req.body;
    
    const comment = await commentService.createComment({
      MaPhim,
      MaNguoiDung,
      content,
      MaBinhLuanCha,
      rating
    });
    
    return sendSuccess(res, 'Thêm bình luận thành công', comment, 201);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    const { content } = req.body;
    
    const comment = await commentService.updateComment(id, MaNguoiDung, content);
    
    return sendSuccess(res, 'Cập nhật bình luận thành công', comment);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    const userRole = req.user.VaiTro;
    
    await commentService.deleteComment(id, MaNguoiDung, userRole);
    
    return sendSuccess(res, 'Xóa bình luận thành công');
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.likeComment = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    const result = await commentService.likeComment(id, MaNguoiDung);
    
    return sendSuccess(res, 'Like bình luận thành công', result);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};
