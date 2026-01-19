const ratingService = require('../services/ratingService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getRatings = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    
    const ratings = await ratingService.getRatings(MaPhim);
    
    return sendSuccess(res, 'Lấy đánh giá thành công', ratings);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.getUserRating = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    const rating = await ratingService.getUserRating(MaPhim, MaNguoiDung);
    
    return sendSuccess(res, 'Lấy đánh giá người dùng thành công', rating);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.createOrUpdateRating = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    const { rating } = req.body;
    
    if (!rating || rating < 0 || rating > 10) {
      return sendError(res, 'Đánh giá phải từ 0 đến 10', 400);
    }
    
    const result = await ratingService.createOrUpdateRating(MaPhim, MaNguoiDung, rating);
    
    return sendSuccess(res, 'Đánh giá thành công', result, 201);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.deleteRating = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await ratingService.deleteRating(MaPhim, MaNguoiDung);
    
    return sendSuccess(res, 'Xóa đánh giá thành công');
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

// Average rating endpoint used by FE: /ratings/movie/:MaPhim/average
exports.getAverageRating = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const result = await ratingService.getAverageRating(MaPhim);
    return sendSuccess(res, 'Lấy điểm trung bình thành công', result);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};
