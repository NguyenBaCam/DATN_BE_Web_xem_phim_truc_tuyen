const { Movie, Episode, Rating, Comment, User } = require('../models');
const { Op } = require('sequelize');
const tmdbService = require('./tmdbService');
const phimAPIService = require('./phimAPIService');

/**
 * MAPPING PHIM TỪ DATABASE TIẾNG VIỆT SANG API RESPONSE TIẾNG ANH
 * ⚠️ QUAN TRỌNG: Hàm này chuyển đổi cấu trúc dữ liệu từ tiếng Việt sang tiếng Anh
 * 
 * TẠI SAO CẦN MAPPING:
 * - Database sử dụng tiếng Việt không dấu (MaPhim, TieuDe, TomTat...)
 * - Frontend/API sử dụng tiếng Anh (id, title, overview...)
 * - Tách biệt layer database và API để dễ bảo trì
 * 
 * LUỒNG XỬ LÝ:
 * 1. Chuyển đổi Sequelize instance thành plain object (nếu cần)
 * 2. Lấy số tập/mùa từ database (SoTapPhim, SoMua)
 * 3. Nếu không có trong DB, tính toán từ mảng TapPhim (fallback)
 * 4. Map tất cả thuộc tính từ tiếng Việt sang tiếng Anh
 * 5. Map các quan hệ (TheLoai, TapPhim...) nếu included
 * 
 * MAPPING QUAN TRỌNG:
 * - MaPhim → id
 * - TieuDe → title  
 * - TomTat → overview
 * - LoaiPhim → type (single/series)
 * - SoTapPhim → numberOfEpisodes
 * - SoMua → numberOfSeasons
 * - TheLoai[] → genres[] (nếu included)
 * - TapPhim[] → episodes[] (nếu included)
 * 
 * LƯU Ý:
 * - Fallback logic để tính numberOfEpisodes/Seasons từ TapPhim array
 * - Handle cả trường hợp object và Sequelize instance
 * - Map recursive cho episodes và genres nếu có
 */
const mapMovie = (movie) => {
  if (!movie) return null;
  // Bước 1: Chuyển sang plain object
  const m = movie.toJSON ? movie.toJSON() : movie;
  
  // Bước 2: Lấy hoặc tính toán số tập/mùa
  let numberOfEpisodes = m.SoTapPhim || 0;
  let numberOfSeasons = m.SoMua || 0;
  
  // Bước 3: Fallback - tính từ mảng TapPhim nếu DB values = 0
  if ((numberOfEpisodes === 0 || numberOfSeasons === 0) && m.TapPhim && Array.isArray(m.TapPhim)) {
    if (numberOfEpisodes === 0) {
      numberOfEpisodes = m.TapPhim.length;
    }
    if (numberOfSeasons === 0 && numberOfEpisodes > 0) {
      // Tìm season cao nhất trong các tập phim
      numberOfSeasons = Math.max(...m.TapPhim.map(ep => ep.SoMua || 1));
    }
  }
  
  return {
    id: m.MaPhim,
    tmdbId: m.MaTMDB,
    title: m.TieuDe,
    originalTitle: m.TieuDeGoc,
    slug: m.Slug,
    overview: m.TomTat,
    posterPath: m.DuongDanPoster,
    backdropPath: m.DuongDanBackdrop,
    trailerPath: m.DuongDanTrailer,
    releaseDate: m.NgayPhatHanh,
    runtime: m.ThoiLuong,
    voteAverage: m.DiemDanhGia,
    voteCount: m.SoLuotDanhGia,
    popularity: m.DoPhoBien,
    viewCount: m.SoLuotXem,
    type: m.LoaiPhim,
    status: m.TrangThai,
    language: m.NgonNgu,
    isActive: m.TrangThaiHoatDong,
    linkEmbed: m.LinkEmbed,
    m3u8Link: m.LinkM3U8,
    quality: m.ChatLuong,
    serverName: m.TenServer,
    numberOfEpisodes: numberOfEpisodes,
    numberOfSeasons: numberOfSeasons,
    // Map TheLoai association if included
    genres: m.TheLoai ? m.TheLoai.map(g => ({
      id: g.MaTheLoai,
      name: g.TenTheLoai,
      slug: g.Slug,
      tmdbId: g.MaTMDB
    })) : m.DanhSachTheLoai,
    countries: m.DanhSachQuocGia,
    actors: m.DanhSachDienVien,
    directors: m.DanhSachDaoDien,
    episodes: m.TapPhim ? m.TapPhim.map(mapEpisode) : undefined,
    createdAt: m.NgayTao,
    updatedAt: m.NgayCapNhat
  };
};

// Helper: Map Episode từ Vietnamese DB sang English API response
const mapEpisode = (episode) => {
  if (!episode) return null;
  const e = episode.toJSON ? episode.toJSON() : episode;
  
  return {
    id: e.MaTapPhim,
    movieId: e.MaPhim,
    episodeNumber: e.SoTapPhim,
    seasonNumber: e.SoMua,
    title: e.TieuDe,
    overview: e.TomTat,
    linkEmbed: e.LinkEmbed,
    m3u8Link: e.LinkM3U8,
    runtime: e.ThoiLuong,
    airDate: e.NgayPhatSong,
    stillPath: e.DuongDanAnh,
    isActive: e.TrangThaiHoatDong,
    createdAt: e.NgayTao,
    updatedAt: e.NgayCapNhat
  };
};

exports.getMovies = async ({ page, limit, genre, country, year, sort, type }) => {
  const offset = (page - 1) * limit;
  const attributes = await getSafeAttributes();
  
  let where = { TrangThaiHoatDong: true };
  let order = [['NgayTao', 'DESC']];
  
  // Lọc theo loại (single hoặc series)
  if (type) {
    where.LoaiPhim = type;
  }
  
  // Lọc theo thể loại
  if (genre) {
    where.DanhSachTheLoai = { [Op.like]: `%"name":"${genre}"%` };
  }
  
  // Lọc theo quốc gia
  if (country) {
    where.DanhSachQuocGia = { [Op.like]: `%"name":"${country}"%` };
  }
  
  // Lọc theo năm
  if (year) {
    where.NgayPhatHanh = { [Op.like]: `${year}%` };
  }
  
  // Sắp xếp
  if (sort === 'popular') {
    order = [['DoPhoBien', 'DESC']];
  } else if (sort === 'rating') {
    order = [['DiemDanhGia', 'DESC']];
  } else if (sort === 'latest') {
    order = [['NgayPhatHanh', 'DESC']];
  }
  
  const { rows, count } = await Movie.findAndCountAll({
    where,
    order,
    limit,
    offset,
    attributes: attributes || { exclude: ['overview'] }
  });
  
  return {
    movies: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

const getMissingColumnsExcludes = async () => {
  const columns = await Movie.describe();
  const excludes = [];
  if (!columns['number_of_episodes']) excludes.push('numberOfEpisodes');
  if (!columns['number_of_seasons']) excludes.push('numberOfSeasons');
  return excludes;
};

const getSafeAttributes = async () => {
  const excludes = await getMissingColumnsExcludes();
  return excludes.length ? { exclude: excludes } : undefined;
};

exports.getMovieById = async (MaPhim) => {
  const attributes = await getSafeAttributes();
  const movie = await Movie.findByPk(MaPhim, {
    attributes,
    include: [
      {
        model: Episode,
        as: 'TapPhim',
        order: [['seasonNumber', 'ASC'], ['episodeNumber', 'ASC']]
      }
    ]
  });
  
  return mapMovie(movie);
};

exports.getMovieByTmdbId = async (MaTMDB) => {
  const attributes = await getSafeAttributes();
  const movie = await Movie.findOne({
    where: { MaTMDB: MaTMDB.toString() },
    attributes,
    include: [
      {
        model: Episode,
        as: 'TapPhim',
        order: [['seasonNumber', 'ASC'], ['episodeNumber', 'ASC']]
      }
    ]
  });
  
  return mapMovie(movie);
};

exports.getTrending = async (page, limit) => {
  const offset = (page - 1) * limit;
  const attributes = await getSafeAttributes();
  
  const { rows, count } = await Movie.findAndCountAll({
    where: { TrangThaiHoatDong: true },
    order: [['DoPhoBien', 'DESC']],
    limit,
    offset,
    attributes
  });
  
  return {
    movies: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getPopular = async (page, limit) => {
  const offset = (page - 1) * limit;
  const attributes = await getSafeAttributes();
  
  const { rows, count } = await Movie.findAndCountAll({
    where: { TrangThaiHoatDong: true },
    order: [['SoLuotDanhGia', 'DESC'], ['DiemDanhGia', 'DESC']],
    limit,
    offset,
    attributes
  });
  
  return {
    movies: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getLatest = async (page, limit) => {
  const offset = (page - 1) * limit;
  const attributes = await getSafeAttributes();
  
  const { rows, count } = await Movie.findAndCountAll({
    where: { TrangThaiHoatDong: true },
    order: [['NgayPhatHanh', 'DESC']],
    limit,
    offset,
    attributes
  });
  
  return {
    movies: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.search = async (query, page, limit) => {
  const offset = (page - 1) * limit;
  const attributes = await getSafeAttributes();
  
  const { rows, count } = await Movie.findAndCountAll({
    where: {
      TrangThaiHoatDong: true,
      [Op.or]: [
        { TieuDe: { [Op.like]: `%${query}%` } },
        { TieuDeGoc: { [Op.like]: `%${query}%` } }
      ]
    },
    limit,
    offset,
    attributes
  });
  
  return {
    movies: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getLatestDatabaseMovies = async (page, limit) => {
  const offset = (page - 1) * limit;
  const attributes = await getSafeAttributes();
  const { rows, count } = await Movie.findAndCountAll({
    where: { TrangThaiHoatDong: true },
    order: [['NgayTao', 'DESC']],
    limit,
    offset,
    attributes
  });
  
  return {
    movies: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit) || 1
    }
  };
};

exports.getEpisodes = async (MaPhim) => {
  const episodes = await Episode.findAll({
    where: { MaPhim: MaPhim },
    order: [['SoMua', 'ASC'], ['SoTapPhim', 'ASC']]
  });
  
  return episodes.map(mapEpisode);
};

exports.getSimilar = async (MaPhim) => {
  const attributes = await getSafeAttributes();
  const movie = await Movie.findByPk(MaPhim, { attributes });
  
  if (!movie) {
    throw new Error('Không tìm thấy phim');
  }
  
  // Tìm phim cùng thể loại
  const similarMovies = await Movie.findAll({
    where: {
      TrangThaiHoatDong: true,
      MaPhim: { [Op.ne]: MaPhim },
      DanhSachTheLoai: { [Op.like]: `%${movie.DanhSachTheLoai}%` }
    },
    limit: 12,
    order: [['DoPhoBien', 'DESC']],
    attributes
  });
  
  return similarMovies.map(mapMovie);
};

exports.updateView = async (MaPhim, MaNguoiDung) => {
  const attributes = await getSafeAttributes();
  const movie = await Movie.findByPk(MaPhim, { attributes });
  
  if (!movie) {
    throw new Error('Không tìm thấy phim');
  }
  
  // Tăng số lượt xem
  await movie.increment('SoLuotXem');
  
  // Cập nhật lịch sử xem
  const WatchHistory = require('../models/WatchHistory');
  await WatchHistory.upsert({
    MaNguoiDung,
    MaPhim,
    LanXemCuoi: new Date()
  });
};

// Export mapping helpers for use in other services
exports.mapMovie = mapMovie;
exports.mapEpisode = mapEpisode;