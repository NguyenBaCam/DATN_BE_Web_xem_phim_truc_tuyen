const { ActivityLog } = require('../models');
const { Op } = require('sequelize');

// Helper: Map ActivityLog to English
const mapActivityLog = (log) => {
  if (!log) return null;
  const data = log.toJSON ? log.toJSON() : log;
  // Association alias là 'NguoiDung' sau khi chuyển sang tiếng Việt
  const nguoiDung = data.NguoiDung || data.user;
  return {
    id: data.MaNhatKi,
    userId: data.MaNguoiDung,
    action: data.HanhDong,
    module: data.LoaiDoiTuong,
    targetId: data.MaDoiTuong,
    description: data.MoTa,
    details: data.MoTa, // Alias for description
    ipAddress: data.DiaChiIP,
    userAgent: data.ThongTinTrinh,
    metadata: data.DuLieuBoSung,
    createdAt: data.NgayTao,
    userEmail: nguoiDung?.Email || null, // Flat field for easy access
    user: nguoiDung ? {
      id: nguoiDung.MaNguoiDung,
      email: nguoiDung.Email,
      fullName: nguoiDung.HoTen
    } : null
  };
};

class ActivityLogService {
  /**
   * Ghi nhận hành động của admin
   * @param {string} MaNguoiDung - ID của admin
   * @param {string} action - Loại hành động (CREATE, UPDATE, DELETE, LOGIN, LOGOUT, APPROVE, REJECT)
   * @param {string} module - Module (USERS, MOVIES, COMMENTS, SUBSCRIPTIONS, PLANS, CATEGORIES, EPISODES, PAYMENTS)
   * @param {object} details - Chi tiết hành động
   * @param {object} metadata - Metadata bổ sung (IP, userAgent, etc.)
   */
  static async createLog(MaNguoiDung, action, module, details = {}, metadata = {}) {
    try {
      return await ActivityLog.create({
        MaNguoiDung,
        HanhDong: action,
        LoaiDoiTuong: module,
        MoTa: JSON.stringify(details),
        DuLieuBoSung: metadata,
        NgayTao: new Date(),
      });
    } catch (error) {
      console.error('Error creating activity log:', error);
      // Không throw error để không ảnh hưởng đến main flow
    }
  }

  /**
   * Lấy danh sách activity logs
   * @param {object} filters - Bộ lọc (NguoiDungId, action, module, dateFrom, dateTo)
   * @param {number} page - Trang hiện tại
   * @param {number} limit - Số records mỗi trang
   */
  static async getLogs(filters = {}, page = 1, limit = 20) {
    try {
      const where = {};

      if (filters.MaNguoiDung) {
        where.MaNguoiDung = filters.MaNguoiDung;
      }

      if (filters.action) {
        where.HanhDong = filters.action;
      }

      if (filters.module) {
        where.LoaiDoiTuong = filters.module;
      }

      if (filters.search) {
        where[Op.or] = [
          { '$NguoiDung.Email$': { [Op.like]: `%${filters.search}%` } },
          { HanhDong: { [Op.like]: `%${filters.search}%` } },
          { LoaiDoiTuong: { [Op.like]: `%${filters.search}%` } },
        ];
      }

      // Date range filter
      if (filters.dateFrom || filters.dateTo) {
        where.NgayTao = {};
        if (filters.dateFrom) {
          where.NgayTao[Op.gte] = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
          where.NgayTao[Op.lte] = new Date(filters.dateTo);
        }
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await ActivityLog.findAndCountAll({
        where,
        include: [
          {
            association: 'NguoiDung',
            attributes: ['MaNguoiDung', 'Email', 'HoTen'],
          },
        ],
        order: [['NgayTao', 'DESC']],
        limit,
        offset,
      });

      return {
        data: rows.map(log => mapActivityLog(log)),
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      console.error('Error getting activity logs:', error);
      throw error;
    }
  }

  /**
   * Lấy activity logs của một user
   */
  static async getUserLogs(MaNguoiDung, page = 1, limit = 20) {
    return this.getLogs({ MaNguoiDung }, page, limit);
  }

  /**
   * Lấy activity logs của một module
   */
  static async getModuleLogs(module, page = 1, limit = 20) {
    return this.getLogs({ module }, page, limit);
  }

  /**
   * Xóa logs cũ (hơn 90 ngày)
   */
  static async deleteOldLogs(daysOld = 90) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const result = await ActivityLog.destroy({
        where: {
          NgayTao: {
            [Op.lt]: cutoffDate,
          },
        },
      });

      return {
        success: true,
        deletedCount: result,
      };
    } catch (error) {
      console.error('Error deleting old logs:', error);
      throw error;
    }
  }

  /**
   * Thống kê activity
   */
  static async getActivityStats(dateFrom, dateTo) {
    try {
      const where = {};

      if (dateFrom || dateTo) {
        where.NgayTao = {};
        if (dateFrom) {
          where.NgayTao[Op.gte] = new Date(dateFrom);
        }
        if (dateTo) {
          where.NgayTao[Op.lte] = new Date(dateTo);
        }
      }

      const [
        totalLogs,
        logsByAction,
        logsByModule,
        logsByUser,
      ] = await Promise.all([
        ActivityLog.count({ where }),
        ActivityLog.findAll({
          attributes: ['HanhDong', [require('sequelize').fn('COUNT', require('sequelize').col('MaNhatKi')), 'count']],
          where,
          group: ['HanhDong'],
          raw: true,
        }),
        ActivityLog.findAll({
          attributes: ['LoaiDoiTuong', [require('sequelize').fn('COUNT', require('sequelize').col('MaNhatKi')), 'count']],
          where,
          group: ['LoaiDoiTuong'],
          raw: true,
        }),
        ActivityLog.findAll({
          attributes: ['MaNguoiDung', [require('sequelize').fn('COUNT', require('sequelize').col('MaNhatKi')), 'count']],
          where,
          group: ['MaNguoiDung'],
          order: [[require('sequelize').fn('COUNT', require('sequelize').col('MaNhatKi')), 'DESC']],
          limit: 5,
          raw: true,
        }),
      ]);

      return {
        totalLogs,
        byAction: logsByAction.map(l => ({ action: l.HanhDong, count: l.count })),
        byModule: logsByModule.map(l => ({ module: l.LoaiDoiTuong, count: l.count })),
        topUsers: logsByUser.map(l => ({ userId: l.MaNguoiDung, count: l.count })),
      };
    } catch (error) {
      console.error('Error getting activity stats:', error);
      throw error;
    }
  }

  /**
   * Export logs to CSV
   */
  static async exportLogsToCSV(filters = {}) {
    try {
      const { data } = await this.getLogs(filters, 1, 100000);

      const headers = ['Timestamp', 'User Email', 'Action', 'Module', 'Details'];
      const rows = data.map(log => [
        new Date(log.createdAt).toLocaleString('vi-VN'),
        log.user?.Email || 'N/A',
        log.action,
        log.module,
        log.description || '',
      ]);

      return { headers, rows };
    } catch (error) {
      console.error('Error exporting logs:', error);
      throw error;
    }
  }
}

module.exports = ActivityLogService;
