const userService = require('../services/userService');
const favoriteService = require('../services/favoriteService');
const watchLaterService = require('../services/watchLaterService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getProfile = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const user = await userService.getProfile(MaNguoiDung);
    
    return sendSuccess(res, 'Lấy thông tin cá nhân thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const data = req.body;
    
    const user = await userService.updateProfile(MaNguoiDung, data);
    
    return sendSuccess(res, 'Cập nhật thông tin thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.changePassword = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { currentPassword, newPassword } = req.body;
    
    await userService.changePassword(MaNguoiDung, currentPassword, newPassword);
    
    return sendSuccess(res, 'Đổi mật khẩu thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getWatchHistory = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const history = await userService.getWatchHistory(MaNguoiDung, parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy lịch sử xem thành công', history);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const favorites = await favoriteService.getFavoriteList(MaNguoiDung, parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy danh sách yêu thích thành công', favorites);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await favoriteService.toggleFavorite(MaNguoiDung, parseInt(MaPhim));
    
    return sendSuccess(res, result.message, result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.checkFavorite = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const isFavorite = await favoriteService.checkIsFavorite(MaNguoiDung, parseInt(MaPhim));
    
    return sendSuccess(res, 'Kiểm tra thành công', { isFavorite });
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.addFavorite = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    const movieData = req.body;
    
    const result = await favoriteService.addFavorite(MaNguoiDung, MaPhim, movieData);
    
    return sendSuccess(res, 'Thêm vào yêu thích thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await favoriteService.removeFavorite(MaNguoiDung, MaPhim);
    
    return sendSuccess(res, 'Xóa khỏi yêu thích thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const watchLater = await watchLaterService.getWatchLaterList(MaNguoiDung, parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy danh sách xem sau thành công', watchLater);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.toggleWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await watchLaterService.toggleWatchLater(MaNguoiDung, parseInt(MaPhim));
    
    return sendSuccess(res, result.message, result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.checkWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const isWatchLater = await watchLaterService.checkIsWatchLater(MaNguoiDung, parseInt(MaPhim));
    
    return sendSuccess(res, 'Kiểm tra thành công', { isWatchLater });
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.addWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    const movieData = req.body;
    
    const result = await watchLaterService.addWatchLater(MaNguoiDung, MaPhim, movieData);
    
    return sendSuccess(res, 'Thêm vào xem sau thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.removeWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await watchLaterService.removeWatchLater(MaNguoiDung, MaPhim);
    
    return sendSuccess(res, 'Xóa khỏi xem sau thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

