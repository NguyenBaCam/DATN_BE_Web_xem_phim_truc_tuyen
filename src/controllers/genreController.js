const genreService = require('../services/genreService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getGenres = async (req, res) => {
  try {
    const { page, limit, search, isActive } = req.query;
    
    const genres = await genreService.getGenres({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 50,
      search,
      TrangThaiHoatDong: isActive !== undefined ? isActive === 'true' : null
    });
    
    return sendSuccess(res, 'Lấy danh sách thể loại thành công', genres);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getGenreById = async (req, res) => {
  try {
    const { id } = req.params;
    const genre = await genreService.getGenreById(id);
    
    return sendSuccess(res, 'Lấy thông tin thể loại thành công', genre);
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

exports.createGenre = async (req, res) => {
  try {
    const genre = await genreService.createGenre(req.body);
    
    return sendSuccess(res, 'Tạo thể loại thành công', genre, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.updateGenre = async (req, res) => {
  try {
    const { id } = req.params;
    const genre = await genreService.updateGenre(id, req.body);
    
    return sendSuccess(res, 'Cập nhật thể loại thành công', genre);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.deleteGenre = async (req, res) => {
  try {
    const { id } = req.params;
    await genreService.deleteGenre(id);
    
    return sendSuccess(res, 'Xóa thể loại thành công');
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const { id } = req.params;
    const genre = await genreService.toggleActive(id);
    
    return sendSuccess(res, 'Cập nhật trạng thái thành công', genre);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.syncFromTMDB = async (req, res) => {
  try {
    const { genres } = req.body;
    
    if (!genres || !Array.isArray(genres)) {
      return sendError(res, 'Dữ liệu genres không hợp lệ', 400);
    }
    
    const result = await genreService.syncFromTMDB(genres);
    
    return sendSuccess(res, 'Đồng bộ thể loại từ TMDB thành công', result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};
