const { sequelize } = require('../config/database');
const logger = require('../utils/logger');
const { mapMovie } = require('./movieService');

class RecommendationService {
  /**
   * Lấy phim gợi ý dựa trên lịch sử xem
   */
  async getRecommendations(NguoiDungId, limit = 20) {
    try {
      const [movies] = await sequelize.query(
        'CALL SP_GOI_Y_PHIM(?, ?)',
        {
          replacements: [NguoiDungId, limit]
        }
      );
      
      return (movies[0] || []).map(mapMovie);
    } catch (error) {
      logger.error('Error getting recommendations:', error);
      throw new Error('Không thể lấy phim gợi ý');
    }
  }

  /**
   * Phim tương tự (cùng thể loại, diễn viên)
   */
  async getSimilarMovies(PhimId, limit = 10) {
    try {
      const [movies] = await sequelize.query(
        `SELECT DISTINCT p.*
         FROM PHIM p
         WHERE p.MaPhim != ?
           AND p.TrangThaiHoatDong = true
           AND (
             -- Cùng thể loại
             JSON_OVERLAPS(
               p.DanhSachTheLoai,
               (SELECT DanhSachTheLoai FROM PHIM WHERE MaPhim = ?)
             )
           )
         ORDER BY p.DiemDanhGia DESC, p.DoPhoBien DESC
         LIMIT ?`,
        {
          replacements: [PhimId, PhimId, limit]
        }
      );
      
      return movies.map(mapMovie);
    } catch (error) {
      logger.error('Error getting similar movies:', error);
      throw new Error('Không thể lấy phim tương tự');
    }
  }

  /**
   * Top phim trong tháng
   */
  async getTrendingThisMonth(limit = 20) {
    try {
      const [movies] = await sequelize.query(
        `SELECT 
           p.*,
           COUNT(DISTINCT ls.MaNguoiDung) AS SoNguoiXem,
           AVG(dg.DiemDanhGia) AS DiemDanhGiaTB
         FROM PHIM p
         LEFT JOIN LICHSUXEM ls ON ls.MaPhim = p.MaPhim 
           AND ls.LanXemCuoi >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
         LEFT JOIN DANHGIA dg ON dg.MaPhim = p.MaPhim
         WHERE p.TrangThaiHoatDong = true
         GROUP BY p.MaPhim
         ORDER BY SoNguoiXem DESC, p.SoLuotXem DESC
         LIMIT ?`,
        {
          replacements: [limit]
        }
      );
      
      return movies.map(mapMovie);
    } catch (error) {
      logger.error('Error getting trending movies:', error);
      throw new Error('Không thể lấy phim xu hướng');
    }
  }

  /**
   * Phim mới cập nhật
   */
  async getRecentlyAdded(limit = 20) {
    try {
      const [movies] = await sequelize.query(
        `SELECT * FROM PHIM 
         WHERE TrangThaiHoatDong = true
         ORDER BY NgayTao DESC 
         LIMIT ?`,
        {
          replacements: [limit]
        }
      );
      
      return movies.map(mapMovie);
    } catch (error) {
      logger.error('Error getting recently added movies:', error);
      throw new Error('Không thể lấy phim mới');
    }
  }

  /**
   * Phim được đánh giá cao
   */
  async getTopRated(limit = 20) {
    try {
      const [movies] = await sequelize.query(
        `SELECT * FROM PHIM 
         WHERE TrangThaiHoatDong = true 
           AND DiemDanhGia >= 7.0
           AND SoLuotDanhGia >= 5
         ORDER BY DiemDanhGia DESC, SoLuotDanhGia DESC
         LIMIT ?`,
        {
          replacements: [limit]
        }
      );
      
      return movies.map(mapMovie);
    } catch (error) {
      logger.error('Error getting top rated movies:', error);
      throw new Error('Không thể lấy phim đánh giá cao');
    }
  }

  /**
   * Phim phổ biến trong tuần
   */
  async getPopularThisWeek(limit = 20) {
    try {
      const [movies] = await sequelize.query(
        `SELECT 
           p.*,
           COUNT(DISTINCT ls.MaNguoiDung) AS SoNguoiXem
         FROM PHIM p
         LEFT JOIN LICHSUXEM ls ON ls.MaPhim = p.MaPhim 
           AND ls.LanXemCuoi >= DATE_SUB(NOW(), INTERVAL 7 DAY)
         WHERE p.TrangThaiHoatDong = true
         GROUP BY p.MaPhim
         ORDER BY SoNguoiXem DESC, p.DoPhoBien DESC
         LIMIT ?`,
        {
          replacements: [limit]
        }
      );
      
      return movies.map(mapMovie);
    } catch (error) {
      logger.error('Error getting popular movies:', error);
      throw new Error('Không thể lấy phim phổ biến');
    }
  }
}

module.exports = new RecommendationService();
