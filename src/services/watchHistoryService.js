const { WatchHistory, Movie, Episode } = require('../models');
const logger = require('../utils/logger');
const { resolveMovie } = require('./movieResolver');

// Helper: Map WatchHistory to English
const mapWatchHistory = (item) => {
  if (!item) return null;
  const data = item.toJSON ? item.toJSON() : item;
  return {
    id: data.MaLichSu,
    userId: data.MaNguoiDung,
    movieId: data.MaPhim,
    episodeId: data.MaTapPhim,
    watchedDuration: data.ThoiGianDaXem,
    totalDuration: data.TongThoiLuong,
    progress: data.PhanTramTienDo,
    lastWatchedAt: data.LanXemCuoi,
    isCompleted: data.DaXemXong,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat,
    movie: data.Phim ? {
      id: data.Phim.MaPhim,
      title: data.Phim.TieuDe,
      posterPath: data.Phim.DuongDanPoster,
      backdropPath: data.Phim.DuongDanBackdrop,
      duration: data.Phim.ThoiLuong,
      genres: data.Phim.DanhSachTheLoai,
      countries: data.Phim.DanhSachQuocGia,
      releaseDate: data.Phim.NgayPhatHanh
    } : null,
    episode: data.TapPhim ? {
      id: data.TapPhim.MaTapPhim,
      title: data.TapPhim.TieuDe,
      seasonNumber: data.TapPhim.SoMua,
      episodeNumber: data.TapPhim.SoTapPhim,
      duration: data.TapPhim.ThoiLuong
    } : null
  };
};

class WatchHistoryService {
  async saveWatchProgress(MaNguoiDung, MaPhim, episodeId, watchedDuration = 0, totalDuration = 0) {
    try {
      const movie = await resolveMovie(MaPhim);
      if (!movie) {
        throw new Error('Không tìm thấy phim');
      }

      const resolvedMaPhim = movie.MaPhim;
      const progress = totalDuration > 0 ? Math.min(100, Math.round((watchedDuration / totalDuration) * 100)) : 0;

      const [record, created] = await WatchHistory.findOrCreate({
        where: { MaNguoiDung: MaNguoiDung, MaPhim: resolvedMaPhim, MaTapPhim: episodeId || null },
        defaults: {
          ThoiGianDaXem: watchedDuration,
          TongThoiLuong: totalDuration,
          PhanTramTienDo: progress,
          LanXemCuoi: new Date()
        }
      });

      if (!created) {
        await record.update({
          ThoiGianDaXem: watchedDuration,
          TongThoiLuong: totalDuration,
          PhanTramTienDo: progress,
          LanXemCuoi: new Date()
        });
      }

      return {
        success: true,
        progress
      };
    } catch (error) {
      logger.error('Error saving watch progress:', error);
      throw new Error('Không thể lưu tiến độ xem phim');
    }
  }

  async getContinueWatching(MaNguoiDung, limit = 10) {
    try {
      const items = await WatchHistory.findAll({
        where: { MaNguoiDung: MaNguoiDung },
        include: [
          {
            model: Movie,
            as: 'Phim',
            attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster', 'DuongDanBackdrop', 'ThoiLuong', 'DanhSachTheLoai', 'DanhSachQuocGia', 'NgayPhatHanh']
          },
          {
            model: Episode,
            as: 'TapPhim',
            attributes: ['MaTapPhim', 'TieuDe', 'SoMua', 'SoTapPhim', 'ThoiLuong']
          }
        ],
        order: [['LanXemCuoi', 'DESC']],
        limit
      });

      return items.map(item => mapWatchHistory(item));
    } catch (error) {
      logger.error('Error getting continue watching:', error);
      throw new Error('Không thể lấy danh sách phim đang xem');
    }
  }

  async getWatchHistory(MaNguoiDung, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      const { rows, count } = await WatchHistory.findAndCountAll({
        where: { MaNguoiDung: MaNguoiDung },
        include: [
          {
            model: Movie,
            as: 'Phim',
            attributes: ['MaPhim', 'MaTMDB', 'TieuDe', 'DuongDanPoster', 'DuongDanBackdrop', 'ThoiLuong', 'DanhSachTheLoai', 'DanhSachQuocGia', 'NgayPhatHanh']
          },
          {
            model: Episode,
            as: 'TapPhim',
            attributes: ['MaTapPhim', 'TieuDe', 'SoMua', 'SoTapPhim', 'ThoiLuong']
          }
        ],
        order: [['LanXemCuoi', 'DESC']],
        offset,
        limit
      });

      return {
        data: rows.map(item => mapWatchHistory(item)),
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      logger.error('Error getting watch history:', error);
      throw new Error('Không thể lấy lịch sử xem phim');
    }
  }

  async deleteWatchHistory(MaNguoiDung, MaPhim, episodeId = null) {
    try {
      const movie = await resolveMovie(MaPhim);
      if (!movie) {
        throw new Error('Không tìm thấy phim');
      }

      const where = { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim };
      if (episodeId) {
        where.MaTapPhim = episodeId;
      }

      await WatchHistory.destroy({ where });
      return { success: true };
    } catch (error) {
      logger.error('Error deleting watch history:', error);
      throw new Error('Không thể xóa lịch sử xem');
    }
  }

  async markAsCompleted(MaNguoiDung, MaPhim, episodeId = null) {
    try {
      const movie = await resolveMovie(MaPhim);
      if (!movie) {
        throw new Error('Không tìm thấy phim');
      }

      const where = { MaNguoiDung: MaNguoiDung, MaPhim: movie.MaPhim, MaTapPhim: episodeId || null };
      const [record] = await WatchHistory.findOrCreate({
        where,
        defaults: {
          ThoiGianDaXem: 0,
          TongThoiLuong: 0,
          PhanTramTienDo: 100,
          DaXemXong: true,
          LanXemCuoi: new Date()
        }
      });

      await record.update({
        ThoiGianDaXem: record.TongThoiLuong || record.ThoiGianDaXem,
        TongThoiLuong: record.TongThoiLuong || record.ThoiGianDaXem,
        PhanTramTienDo: 100,
        DaXemXong: true,
        LanXemCuoi: new Date()
      });

      return { success: true };
    } catch (error) {
      logger.error('Error marking as completed:', error);
      throw new Error('Không thể đánh dấu đã xem');
    }
  }
}

module.exports = new WatchHistoryService();
