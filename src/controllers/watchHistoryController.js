const { sendSuccess, sendError } = require('../utils/response');
const watchHistoryService = require('../services/watchHistoryService');

exports.saveWatchHistory = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim, tmdbId, MaTapPhim, watchedDuration = 0, totalDuration = 0, title, posterPath } = req.body;
    
    // Nếu là tmdbId, cần tìm hoặc tạo movie trong database
    let actualMovieId = MaPhim;
    if (!MaPhim && tmdbId) {
      const { Movie } = require('../models');
      let movie = await Movie.findOne({ where: { MaTMDB: parseInt(tmdbId) } });
      
      // Nếu phim chưa tồn tại, tạo mới
      if (!movie) {
        movie = await Movie.create({
          MaTMDB: parseInt(tmdbId),
          TieuDe: title || 'Unknown',
          DuongDanPoster: posterPath || null,
          NgayTao: new Date(),
          NgayCapNhat: new Date()
        });
      }
      
      actualMovieId = movie.MaPhim;
    }
    
    if (!actualMovieId) {
      return sendError(res, 'Thiếu MaPhim hoặc tmdbId', 400);
    }
    
    const safeWatched = Number.isFinite(parseInt(watchedDuration)) ? parseInt(watchedDuration) : 0;
    const safeTotal = Number.isFinite(parseInt(totalDuration)) ? parseInt(totalDuration) : 0;

    const result = await watchHistoryService.saveWatchProgress(
      MaNguoiDung,
      parseInt(actualMovieId),
      MaTapPhim ? parseInt(MaTapPhim) : null,
      safeWatched,
      safeTotal
    );
    
    return sendSuccess(res, 'Lưu lịch sử xem thành công', result);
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

    // Gộp thông tin phim với tiến độ xem
    const movies = result.data.map((history) => {
      const movieData = history.movie?.toJSON?.() || history.movie || {};
      const episodeData = history.episode?.toJSON?.() || history.episode || null;
      const progress = history.totalDuration
        ? Math.min(100, Math.round((history.watchedDuration / history.totalDuration) * 100))
        : 0;

      return {
        ...movieData,
        episode: episodeData,
        watchProgress: progress,
        watchedDuration: history.watchedDuration,
        totalDuration: history.totalDuration,
        LanXemCuoi: history.LanXemCuoi,
      };
    });

    return sendSuccess(res, 'Lấy lịch sử xem thành công', {
      data: movies,
      pagination: result.pagination
    });
  } catch (error) {
    return sendError(res, error.message, error.statusCode || 500);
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
    
    return sendSuccess(res, 'Lấy danh sách xem tiếp thành công', { movies });
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.deleteWatchHistory = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { MaPhim } = req.params;
    const { MaTapPhim } = req.query;
    
    const result = await watchHistoryService.deleteWatchHistory(
      MaNguoiDung,
      parseInt(MaPhim),
      MaTapPhim ? parseInt(MaTapPhim) : null
    );
    
    if (!result.success) {
      return sendError(res, 'Lịch sử xem không tồn tại', 404);
    }
    
    return sendSuccess(res, 'Xóa lịch sử xem thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};
