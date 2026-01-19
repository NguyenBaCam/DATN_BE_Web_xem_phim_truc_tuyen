const { sendSuccess, sendError } = require('../utils/response');
const favoriteService = require('../services/favoriteService');

exports.getFavorites = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const result = await favoriteService.getFavoriteList(
      MaNguoiDung,
      parseInt(page),
      parseInt(limit)
    );
    
    // Extract movies from Favorite records
    const movies = result.data.map(fav => fav.movie);
    
    return sendSuccess(res, 'Lấy danh sách yêu thích thành công', {
      data: movies,
      pagination: result.pagination
    });
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.addToFavorites = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await favoriteService.addFavorite(MaNguoiDung, parseInt(MaPhim));
    
    if (!result.success) {
      return sendError(res, result.message, 400);
    }
    
    return sendSuccess(res, result.message);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.removeFromFavorites = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const removed = await favoriteService.removeFavorite(MaNguoiDung, parseInt(MaPhim));
    
    if (!removed) {
      return sendError(res, 'Phim không có trong danh sách yêu thích', 404);
    }
    
    return sendSuccess(res, 'Xóa khỏi yêu thích thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await favoriteService.toggleFavorite(MaNguoiDung, parseInt(MaPhim));
    
    return sendSuccess(res, result.message, { isFavorited: result.isFavorited });
  } catch (error) {
    return sendError(res, error.message);
  }
};
