const { Favorite, Movie } = require('../models');
const logger = require('../utils/logger');
const { resolveMovie } = require('./movieResolver');

// Helper: Map Favorite to English
const mapFavorite = (favorite) => {
  if (!favorite) return null;
  const data = favorite.toJSON ? favorite.toJSON() : favorite;
  return {
    id: data.MaYeuThich,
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

exports.toggleFavorite = async (MaNguoiDung, MaPhim) => {
  try {
    // Resolve movie - có thể là TMDB ID hoặc internal ID
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      throw new Error('Không tìm thấy phim');
    }

    const resolvedMaPhim = movie.MaPhim;
    const existing = await Favorite.findOne({ where: { MaNguoiDung, MaPhim: resolvedMaPhim } });

    if (existing) {
      await existing.destroy();
      return { isFavorited: false, message: 'Đã xóa khỏi danh sách yêu thích' };
    }

    await Favorite.create({ MaNguoiDung, MaPhim: resolvedMaPhim });
    return { isFavorited: true, message: 'Đã thêm vào danh sách yêu thích' };
  } catch (error) {
    logger.error('Error in toggleFavorite:', error);
    throw error;
  }
};

exports.addFavorite = async (MaNguoiDung, MaPhim) => {
  try {
    // Resolve movie - có thể là TMDB ID hoặc internal ID
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      throw new Error('Không tìm thấy phim');
    }

    const [record, created] = await Favorite.findOrCreate({ where: { MaNguoiDung, MaPhim: movie.MaPhim } });
    if (!created) {
      return { success: false, message: 'Phim đã có trong danh sách yêu thích' };
    }
    return { success: true, message: 'Đã thêm vào danh sách yêu thích' };
  } catch (error) {
    logger.error('Error in addFavorite:', error);
    throw error;
  }
};

exports.getFavoriteList = async (MaNguoiDung, page = 1, limit = 20) => {
  try {
    const offset = (page - 1) * limit;
    const { rows, count } = await Favorite.findAndCountAll({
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
      data: rows.map(fav => mapFavorite(fav)),
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    logger.error('Error in getFavoriteList:', error);
    throw error;
  }
};

exports.checkIsFavorite = async (MaNguoiDung, MaPhim) => {
  try {
    // Resolve movie - có thể là TMDB ID hoặc internal ID
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      return false; // Movie không tồn tại => chắc chắn không favorite
    }
    
    const count = await Favorite.count({ where: { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim } });
    return count > 0;
  } catch (error) {
    logger.error('Error in checkIsFavorite:', error);
    throw error;
  }
};

exports.removeFavorite = async (MaNguoiDung, MaPhim) => {
  try {
    // Resolve movie - có thể là TMDB ID hoặc internal ID
    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      throw new Error('Không tìm thấy phim');
    }
    
    const removed = await Favorite.destroy({ where: { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim } });
    return removed > 0;
  } catch (error) {
    logger.error('Error in removeFavorite:', error);
    throw error;
  }
};

exports.getFavoriteCount = async (MaNguoiDung) => {
  try {
    return Favorite.count({ where: { MaNguoiDung: MaNguoiDung } });
  } catch (error) {
    logger.error('Error in getFavoriteCount:', error);
    throw error;
  }
};
