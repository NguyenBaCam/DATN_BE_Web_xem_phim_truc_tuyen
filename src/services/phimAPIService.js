const axios = require('axios');
const config = require('../config');

// Dùng config tập trung (dự phòng env cập nhật sang PhimAPI)
const phimApi = axios.create({
  baseURL: (config?.phimapi?.baseURL) || process.env.PHIM_API_BASE_URL || 'https://phimapi.com',
  timeout: 30000,
});

// Hàm tiện ích GET nhất quán + xử lý lỗi
async function safeGet(url, params) {
  try {
    const response = await phimApi.get(url, params ? { params } : undefined);
    return response?.data;
  } catch (error) {
    const status = error?.response?.status;
    const errMsg = error?.response?.data?.message || error.message;
    console.error(`PhimAPI GET ${url} failed${status ? ` [${status}]` : ''}:`, errMsg);
    throw new Error('Không thể kết nối hoặc lấy dữ liệu từ PhimAPI');
  }
}

exports.getMovieBySlug = async (slug) => {
  return safeGet(`/phim/${slug}`);
};

exports.searchMovie = async (keyword) => {
  return safeGet('/v1/api/tim-kiem', { keyword });
};

exports.getMovieList = async (page = 1) => {
  try {
    return await safeGet('/v1/api/danh-sach/phim-moi-cap-nhat', { page });
  } catch {
    return { items: [] };
  }
};

exports.getMovieByCategory = async (category, page = 1) => {
  try {
    return await safeGet(`/v1/api/the-loai/${category}`, { page });
  } catch {
    return { items: [] };
  }
};
