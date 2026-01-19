const { Rating, User } = require('../models');
const sequelize = require('../config/database');
const { resolveMovie } = require('./movieResolver');
// Helper: Map Rating to English
const mapRating = (rating) => {
  if (!rating) return null;
  const data = rating.toJSON ? rating.toJSON() : rating;
  return {
    id: data.MaDanhGia,
    movieId: data.MaPhim,
    userId: data.MaNguoiDung,
    rating: data.DiemDanhGia,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};
exports.getRatings = async (MaPhim) => {
  // Verify movie exists (by PK or tmdbId)
  const movie = await resolveMovie(MaPhim);
  if (!movie) {
    const err = new Error('Không tìm thấy phim');
    err.statusCode = 404;
    throw err;
  }
  
  // Get rating statistics
  const stats = await Rating.findOne({
    where: { MaPhim: movie.MaPhim },
    attributes: [
      [sequelize.fn('AVG', sequelize.col('DiemDanhGia')), 'average'],
      [sequelize.fn('COUNT', sequelize.col('MaDanhGia')), 'count']
    ],
    raw: true
  });
  
  // Get rating distribution
  const distribution = await Rating.findAll({
    where: { MaPhim: movie.MaPhim },
    attributes: [
      'DiemDanhGia',
      [sequelize.fn('COUNT', sequelize.col('MaDanhGia')), 'count']
    ],
    group: ['DiemDanhGia'],
    raw: true
  });
  
  return {
    average: parseFloat(parseFloat(stats.average || 0).toFixed(1)),
    totalRatings: parseInt(stats.count || 0),
    distribution: distribution.map(d => ({
      rating: d.DiemDanhGia,
      count: d.count
    }))
  };
};

exports.getUserRating = async (MaPhim, MaNguoiDung) => {
  const movie = await resolveMovie(MaPhim);
  if (!movie) {
    const err = new Error('Không tìm thấy phim');
    err.statusCode = 404;
    throw err;
  }
  const rating = await Rating.findOne({
    where: { MaPhim: movie.MaPhim, MaNguoiDung: MaNguoiDung }
  });
  
  return rating ? mapRating(rating) : null;
};

exports.createOrUpdateRating = async (MaPhim, MaNguoiDung, ratingValue) => {
  // Verify movie exists
  const movie = await resolveMovie(MaPhim);
  if (!movie) {
    const err = new Error('Không tìm thấy phim');
    err.statusCode = 404;
    throw err;
  }
  
  // Validate rating range
  if (ratingValue < 0 || ratingValue > 10) {
    throw new Error('Đánh giá phải từ 0 đến 10');
  }
  
  // Check if rating exists
  let rating = await Rating.findOne({
    where: { MaPhim: movie.MaPhim, MaNguoiDung: MaNguoiDung }
  });
  
  let created = false;
  if (rating) {
    // Update existing
    await rating.update({ DiemDanhGia: ratingValue });
  } else {
    // Create new
    rating = await Rating.create({
      MaPhim: movie.MaPhim,
      MaNguoiDung: MaNguoiDung,
      DiemDanhGia: ratingValue
    });
    created = true;
  }
  
  // Update movie average rating
  const stats = await Rating.findOne({
    where: { MaPhim: movie.MaPhim },
    attributes: [
      [sequelize.fn('AVG', sequelize.col('DiemDanhGia')), 'average'],
      [sequelize.fn('COUNT', sequelize.col('MaDanhGia')), 'count']
    ],
    raw: true
  });
  
  await movie.update({
    DiemDanhGia: parseFloat(stats.average || 0).toFixed(1),
    SoLuotDanhGia: parseInt(stats.count || 0)
  });
  
  return {
    rating: mapRating(rating),
    created,
    movieStats: {
      average: parseFloat(parseFloat(stats.average || 0).toFixed(1)),
      count: parseInt(stats.count || 0)
    }
  };
};

exports.deleteRating = async (MaPhim, MaNguoiDung) => {
  const movie = await resolveMovie(MaPhim);
  const deleted = await Rating.destroy({
    where: { MaPhim: movie?.MaPhim || MaPhim, MaNguoiDung: MaNguoiDung }
  });
  // Idempotent delete: return false if nothing deleted
  return deleted > 0;
};

// Get average rating and count for a movie
exports.getAverageRating = async (MaPhim) => {
  const movie = await resolveMovie(MaPhim);
  if (!movie) {
    const err = new Error('Không tìm thấy phim');
    err.statusCode = 404;
    throw err;
  }
  const stats = await Rating.findOne({
    where: { MaPhim: movie.MaPhim },
    attributes: [
      [sequelize.fn('AVG', sequelize.col('DiemDanhGia')), 'average'],
      [sequelize.fn('COUNT', sequelize.col('MaDanhGia')), 'count']
    ],
    raw: true
  });

  const average = stats && stats.average ? parseFloat(parseFloat(stats.average).toFixed(1)) : 0;
  const count = stats && stats.count ? parseInt(stats.count) : 0;

  return { average, count };
};