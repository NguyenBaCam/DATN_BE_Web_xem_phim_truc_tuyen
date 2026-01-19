const axios = require('axios');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');

const tmdbApi = axios.create({
  baseURL: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  params: {
    api_key: process.env.TMDB_API_KEY,
    language: 'vi-VN'
  }
});

exports.getTrendingMovies = async (timeWindow = 'week') => {
  try {
    // Kiểm tra cache trước tiên
    const cacheKey = `trending:${timeWindow}`;
    const cached = await cacheService.getCachedMovieList(cacheKey);
    if (cached) {
      return cached;
    }

    // Lấy từ API
    const response = await tmdbApi.get(`/trending/movie/${timeWindow}`);
    const results = response.data.results;

    // Lưu kết quả vào cache trong 1 giờ
    await cacheService.cacheMovieList(cacheKey, results, 3600);

    return results;
  } catch (error) {
    logger.error('Lỗi lấy danh sách phim xu hướng:', error);
    throw new Error('Không thể lấy danh sách phim xu hướng');
  }
};

exports.getPopularMovies = async (page = 1) => {
  try {
    const response = await tmdbApi.get('/movie/popular', {
      params: { page }
    });
    return response.data.results;
  } catch (error) {
    logger.error('Lỗi lấy danh sách phim phổ biến:', error);
    throw new Error('Không thể lấy danh sách phim phổ biến');
  }
};

exports.getTopRatedMovies = async (page = 1) => {
  try {
    const response = await tmdbApi.get('/movie/top_rated', {
      params: { page }
    });
    return response.data.results;
  } catch (error) {
    logger.error('Lỗi lấy danh sách phim đánh giá cao:', error);
    throw new Error('Không thể lấy danh sách phim đánh giá cao');
  }
};

exports.getUpcomingMovies = async (page = 1) => {
  try {
    const response = await tmdbApi.get('/movie/upcoming', {
      params: { page }
    });
    return response.data.results;
  } catch (error) {
    logger.error('Lỗi lấy danh sách phim sắp ra mắt:', error);
    throw new Error('Không thể lấy danh sách phim sắp ra mắt');
  }
};

exports.getMovieDetails = async (tmdbId) => {
  try {
    const response = await tmdbApi.get(`/movie/${tmdbId}`, {
      params: {
        append_to_response: 'videos,credits,similar,keywords'
      }
    });
    return response.data;
  } catch (error) {
    logger.error('Lỗi lấy chi tiết phim:', error);
    throw new Error('Không thể lấy chi tiết phim');
  }
};

exports.searchMovies = async (query, page = 1) => {
  try {
    const response = await tmdbApi.get('/search/movie', {
      params: { query, page }
    });
    return response.data;
  } catch (error) {
    logger.error('Lỗi tìm kiếm phim:', error);
    throw new Error('Không thể tìm kiếm phim');
  }
};

exports.getMovieVideos = async (tmdbId) => {
  try {
    const response = await tmdbApi.get(`/movie/${tmdbId}/videos`);
    return response.data.results;
  } catch (error) {
    logger.error('Lỗi lấy video phim:', error);
    return [];
  }
};

exports.getMovieCredits = async (tmdbId) => {
  try {
    const response = await tmdbApi.get(`/movie/${tmdbId}/credits`);
    return response.data;
  } catch (error) {
    logger.error('Lỗi lấy thông tin diễn viên phim:', error);
    return { cast: [], crew: [] };
  }
};

exports.getSimilarMovies = async (tmdbId, page = 1) => {
  try {
    const response = await tmdbApi.get(`/movie/${tmdbId}/similar`, {
      params: { page }
    });
    return response.data.results;
  } catch (error) {
    logger.error('Lỗi lấy danh sách phim tương tự:', error);
    return [];
  }
};

exports.getGenres = async () => {
  try {
    const response = await tmdbApi.get('/genre/movie/list');
    return response.data.genres;
  } catch (error) {
    logger.error('Lỗi lấy danh sách thể loại:', error);
    return [];
  }
};