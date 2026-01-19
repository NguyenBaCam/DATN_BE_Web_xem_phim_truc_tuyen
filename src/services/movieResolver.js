const { Movie } = require('../models');
const tmdbService = require('./tmdbService');
const logger = require('../utils/logger');
const { mapMovie } = require('./movieService');

// Tạo payload an toàn cho Movie.create chỉ dùng cột tồn tại trong DB
const buildSafeMoviePayload = (tmdbData, columns) => {
  if (!tmdbData) return null;

  const rawAttrs = Movie.rawAttributes;
  const type = tmdbData.first_air_date || tmdbData.media_type === 'tv' ? 'series' : 'single';

  const payload = {
    MaTMDB: tmdbData.id,
    TieuDe: tmdbData.title || tmdbData.name || 'No title',
    TieuDeGoc: tmdbData.original_title || tmdbData.original_name || tmdbData.title || tmdbData.name,
    TomTat: tmdbData.overview || '',
    DuongDanPoster: tmdbData.poster_path || null,
    DuongDanBackdrop: tmdbData.backdrop_path || null,
    NgayPhatHanh: tmdbData.release_date || tmdbData.first_air_date || null,
    ThoiLuong: tmdbData.runtime || null,
    DiemDanhGia: tmdbData.vote_average || 0,
    SoLuotDanhGia: tmdbData.vote_count || 0,
    DoPhoBien: tmdbData.popularity || 0,
    SoLuotXem: 0,
    LoaiPhim: type,
    TrangThai: tmdbData.status || null,
    DuongDanTrailer: null,
    TrangThaiHoatDong: true,
    NgonNgu: tmdbData.original_language || 'vi',
    LinkEmbed: null
  };

  const safePayload = {};
  Object.entries(payload).forEach(([attr, value]) => {
    const fieldName = rawAttrs[attr]?.field || attr;
    if (columns[fieldName]) {
      safePayload[attr] = value;
    }
  });

  if (!safePayload.MaTMDB) return null;
  return safePayload;
};

const autoCreateMovieFromTmdb = async (tmdbIdLike, columns) => {
  const tmdbNumeric = Number(tmdbIdLike);
  if (!tmdbNumeric || Number.isNaN(tmdbNumeric)) return null;

  try {
    const tmdbData = await tmdbService.getMovieDetails(tmdbNumeric);
    const payload = buildSafeMoviePayload(tmdbData, columns);
    if (!payload) return null;
    // Chỉ lưu các cột thực tế tồn tại trong DB để tránh ER_BAD_FIELD_ERROR
    return await Movie.create(payload, { fields: Object.keys(payload) });
  } catch (error) {
    logger.error('Auto-create movie from TMDB failed:', error);
    return null;
  }
};

// Phân giải phim qua PK hoặc tmdbId, chỉ chọn cột tồn tại trong DB
const resolveMovie = async (PhimIdLike) => {
  const columns = await Movie.describe();

  // Chỉ chọn các thuộc tính có cột thực tế để tránh ER_BAD_FIELD_ERROR
  const safeAttributes = Object.entries(Movie.rawAttributes)
    .filter(([attr, meta]) => {
      const fieldName = meta.field || attr;
      return Boolean(columns[fieldName]);
    })
    .map(([attr]) => attr);

  const findOptions = safeAttributes.length ? { attributes: safeAttributes } : {};

  // Thử tìm theo ID nội bộ trước
  let movie = await Movie.findByPk(PhimIdLike, findOptions);
  
  // Nếu không tìm thấy, thử tìm theo tmdbId (so sánh chuỗi)
  if (!movie) {
    movie = await Movie.findOne({ where: { MaTMDB: PhimIdLike?.toString() }, ...findOptions });
  }

  // Nếu vẫn không tìm thấy và có tmdbId, tự động đồng bộ từ TMDB
  if (!movie && PhimIdLike) {
    const created = await autoCreateMovieFromTmdb(PhimIdLike, columns);
    if (created) {
      movie = created;
    }
  }

  // Trả về raw movie object thay vì mapped để giữ MaPhim
  return movie;
};

module.exports = {
  resolveMovie
};
