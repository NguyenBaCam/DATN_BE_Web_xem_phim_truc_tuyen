const movieService = require('../services/movieService');
const watchHistoryService = require('../services/watchHistoryService');
const recommendationService = require('../services/recommendationService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getMovies = async (req, res) => {
  try {
    const { page = 1, limit = 20, genre, country, year, sort, type } = req.query;
    
    const movies = await movieService.getMovies({
      page: parseInt(page),
      limit: parseInt(limit),
      genre,
      country,
      year,
      sort,
      type
    });
    
    return sendSuccess(res, 'Lấy danh sách phim thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    const movie = await movieService.getMovieById(id);
    
    if (!movie) {
      return sendError(res, 'Không tìm thấy phim', 404);
    }
    
    return sendSuccess(res, 'Lấy thông tin phim thành công', movie);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getMovieByTmdbId = async (req, res) => {
  try {
    const { tmdbId } = req.params;
    const movie = await movieService.getMovieByTmdbId(tmdbId);
    
    if (!movie) {
      return sendError(res, 'Không tìm thấy phim', 404);
    }
    
    return sendSuccess(res, 'Lấy thông tin phim thành công', movie);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getTrending = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const movies = await movieService.getTrending(parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim xu hướng thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getPopular = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const movies = await movieService.getPopular(parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim phổ biến thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getLatest = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const movies = await movieService.getLatest(parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim mới nhất thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.search = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return sendError(res, 'Vui lòng nhập từ khóa tìm kiếm', 400);
    }
    
    const movies = await movieService.search(q, parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Tìm kiếm thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getLatestDatabaseMovies = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const movies = await movieService.getLatestDatabaseMovies(parseInt(page), parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim mới thêm vào thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getEpisodes = async (req, res) => {
  try {
    const { id } = req.params;
    const episodes = await movieService.getEpisodes(id);
    
    return sendSuccess(res, 'Lấy danh sách tập phim thành công', episodes);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getSimilar = async (req, res) => {
  try {
    const { id } = req.params;
    const movies = await movieService.getSimilar(id);
    
    return sendSuccess(res, 'Lấy phim tương tự thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.updateView = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user?.MaNguoiDung;
    
    await movieService.updateView(id, MaNguoiDung);
    
    return sendSuccess(res, 'Cập nhật lượt xem thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getMovieComments = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const commentService = require('../services/commentService');
    const result = await commentService.getComments(
      id,
      parseInt(page),
      parseInt(limit)
    );
    
    return sendSuccess(res, 'Lấy bình luận phim thành công', {
      data: result.comments,
      pagination: result.pagination
    });
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
  }
};

// ==================== WATCH HISTORY ====================

exports.saveWatchProgress = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const { MaTapPhim, watchedDuration, totalDuration } = req.body;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    const result = await watchHistoryService.saveWatchProgress(
      MaNguoiDung,
      parseInt(MaPhim),
      MaTapPhim ? parseInt(MaTapPhim) : null,
      parseInt(watchedDuration),
      parseInt(totalDuration)
    );
    
    return sendSuccess(res, 'Đã lưu tiến độ xem phim', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getContinueWatching = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { limit = 10 } = req.query;
    
    const movies = await watchHistoryService.getContinueWatching(
      MaNguoiDung,
      parseInt(limit)
    );
    
    return sendSuccess(res, 'Lấy danh sách phim đang xem thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getWatchHistory = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const result = await watchHistoryService.getWatchHistory(
      MaNguoiDung,
      parseInt(page),
      parseInt(limit)
    );
    
    return sendSuccess(res, 'Lấy lịch sử xem thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.deleteWatchHistory = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const { MaTapPhim } = req.query;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await watchHistoryService.deleteWatchHistory(
      MaNguoiDung,
      parseInt(MaPhim),
      MaTapPhim ? parseInt(MaTapPhim) : null
    );
    
    return sendSuccess(res, 'Đã xóa lịch sử xem');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.markAsCompleted = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const { MaTapPhim } = req.body;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await watchHistoryService.markAsCompleted(
      MaNguoiDung,
      parseInt(MaPhim),
      MaTapPhim ? parseInt(MaTapPhim) : null
    );
    
    return sendSuccess(res, 'Đã đánh dấu xem xong');
  } catch (error) {
    return sendError(res, error.message);
  }
};

// ==================== RECOMMENDATIONS ====================

exports.getRecommendations = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { limit = 20 } = req.query;
    
    const movies = await recommendationService.getRecommendations(
      MaNguoiDung,
      parseInt(limit)
    );
    
    return sendSuccess(res, 'Lấy phim gợi ý thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getTrendingThisMonth = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const movies = await recommendationService.getTrendingThisMonth(parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim xu hướng tháng này thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getTopRated = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const movies = await recommendationService.getTopRated(parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim đánh giá cao thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getRecentlyAdded = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const movies = await recommendationService.getRecentlyAdded(parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim mới cập nhật thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getPopularThisWeek = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const movies = await recommendationService.getPopularThisWeek(parseInt(limit));
    
    return sendSuccess(res, 'Lấy phim phổ biến tuần này thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};