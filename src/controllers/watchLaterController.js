const { sendSuccess, sendError } = require('../utils/response');
const watchLaterService = require('../services/watchLaterService');

exports.getWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const result = await watchLaterService.getWatchLaterList(
      MaNguoiDung,
      parseInt(page),
      parseInt(limit)
    );
    
    // Extract movies from WatchLater records
    const movies = result.data.map(wl => wl.movie);
    
    return sendSuccess(res, 'Lấy danh sách xem sau thành công', {
      data: movies,
      pagination: result.pagination
    });
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

exports.addToWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await watchLaterService.addToWatchLater(MaNguoiDung, parseInt(MaPhim));
    
    if (!result.success) {
      return sendError(res, result.message, 400);
    }
    
    return sendSuccess(res, result.message);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.removeFromWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await watchLaterService.removeFromWatchLater(MaNguoiDung, parseInt(MaPhim));
    
    if (!result.success) {
      return sendError(res, result.message, 404);
    }
    
    return sendSuccess(res, result.message);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.toggleWatchLater = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    
    const result = await watchLaterService.toggleWatchLater(MaNguoiDung, parseInt(MaPhim));
    
    return sendSuccess(res, result.message, { isWatchLater: result.isWatchLater });
  } catch (error) {
    return sendError(res, error.message);
  }
};
