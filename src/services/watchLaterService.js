const { WatchLater, Movie } = require('../models');
const logger = require('../utils/logger');
const { resolveMovie } = require('./movieResolver');

// Helper: Map WatchLater to English
const mapWatchLater = (item) => {
  if (!item) return null;
  const data = item.toJSON ? item.toJSON() : item;
  return {
    id: data.MaXemSau,
    userId: data.MaNguoiDung,
    movieId: data.MaPhim,
    createdAt: data.NgayTao,
    movie: data.Phim ? {
      id: data.Phim.MaPhim,
      tmdbId: data.Phim.MaTMDB,
      title: data.Phim.TieuDe,
      posterPath: data.Phim.DuongDanPoster,
      backdropPath: data.Phim.DuongDanBackdrop,
      duration: data.Phim.ThoiLuong,
      genres: data.Phim.DanhSachTheLoai,
      countries: data.Phim.DanhSachQuocGia,
      releaseDate: data.Phim.NgayPhatHanh
    } : null
  };
};

exports.addToWatchLater = async (MaNguoiDung, MaPhim) => {
  try {
    // Đảm bảo phim tồn tại (tự động đồng bộ từ TMDB nếu cần)
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      throw new Error('Không thể tìm thấy hoặc đồng bộ phim từ TMDB');
    }

    const [record, created] = await WatchLater.findOrCreate({
      where: { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim }
    });

    if (!created) {
      return { success: false, message: 'Phim đã có trong danh sách xem sau' };
    }

    return { success: true, message: 'Đã thêm vào danh sách xem sau' };
  } catch (error) {
    logger.error('Error in addToWatchLater:', error);
    throw error;
  }
};

exports.getWatchLaterList = async (MaNguoiDung, page = 1, limit = 20) => {
  try {
    const offset = (page - 1) * limit;

    const { rows, count } = await WatchLater.findAndCountAll({
      where: { MaNguoiDung: MaNguoiDung },
      include: [{
        model: Movie,
        as: 'Phim',
        attributes: ['MaPhim', 'MaTMDB', 'TieuDe', 'DuongDanPoster', 'DuongDanBackdrop', 'ThoiLuong', 'DanhSachTheLoai', 'DanhSachQuocGia', 'NgayPhatHanh']
      }],
      order: [['NgayTao', 'DESC']],
      offset,
      limit
    });

    return {
      data: rows.map(item => mapWatchLater(item)),
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    logger.error('Error in getWatchLaterList:', error);
    throw error;
  }
};

exports.checkIsWatchLater = async (MaNguoiDung, MaPhim) => {
  try {
    const movie = await resolveMovie(MaPhim);
    if (!movie) return false;
    const count = await WatchLater.count({ where: { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim } });
    return count > 0;
  } catch (error) {
    logger.error('Error in checkIsWatchLater:', error);
    throw error;
  }
};

exports.removeFromWatchLater = async (MaNguoiDung, MaPhim) => {
  try {
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      return { success: false, message: 'Không tìm thấy phim' };
    }
    const removed = await WatchLater.destroy({ where: { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim } });

    if (removed) {
      return { success: true, message: 'Đã xóa khỏi danh sách xem sau' };
    }

    return { success: false, message: 'Không tìm thấy phim trong danh sách' };
  } catch (error) {
    logger.error('Error in removeFromWatchLater:', error);
    throw error;
  }
};

exports.getWatchLaterCount = async (MaNguoiDung) => {
  try {
    return WatchLater.count({ where: { MaNguoiDung: MaNguoiDung } });
  } catch (error) {
    logger.error('Error in getWatchLaterCount:', error);
    throw error;
  }
};

exports.toggleWatchLater = async (MaNguoiDung, MaPhim) => {
  try {
    // Đảm bảo phim tồn tại (tự động đồng bộ từ TMDB nếu cần)
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      throw new Error('Không thể tìm thấy hoặc đồng bộ phim từ TMDB');
    }

    const existing = await WatchLater.findOne({ where: { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim } });

    if (existing) {
      await existing.destroy();
      return { isWatchLater: false, message: 'Đã xóa khỏi danh sách xem sau' };
    }

    await WatchLater.create({ MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim });
    return { isWatchLater: true, message: 'Đã thêm vào danh sách xem sau' };
  } catch (error) {
    logger.error('Error in toggleWatchLater:', error);
    throw error;
  }
};
