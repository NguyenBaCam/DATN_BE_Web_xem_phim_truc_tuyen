const adminService = require('../services/adminService');
const { sendSuccess, sendError } = require('../utils/response');

// User Management
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, VaiTro, status } = req.query;
    
    const users = await adminService.getUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      VaiTro,
      status
    });
    
    return sendSuccess(res, 'Lấy danh sách người dùng thành công', users);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.getUserById(id);
    
    return sendSuccess(res, 'Lấy thông tin người dùng thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    const user = await adminService.updateUser(id, data);
    
    return sendSuccess(res, 'Cập nhật người dùng thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    await adminService.deleteUser(id);
    
    return sendSuccess(res, 'Xóa người dùng thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await adminService.toggleUserStatus(id);
    
    return sendSuccess(res, 'Cập nhật trạng thái thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { VaiTro } = req.body;
    const user = await adminService.updateUserRole(id, VaiTro);
    return sendSuccess(res, 'Cập nhật vai trò người dùng thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.banUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.setUserActive(id, false);
    return sendSuccess(res, 'Khóa tài khoản người dùng thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.unbanUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.setUserActive(id, true);
    return sendSuccess(res, 'Mở khóa tài khoản người dùng thành công', user);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Movie Management
exports.getMovies = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, type, status, year } = req.query;
    
    const movies = await adminService.getMovies({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      type,
      status,
      year: year ? parseInt(year) : null
    });
    
    return sendSuccess(res, 'Lấy danh sách phim thành công', movies);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getMovieDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const movie = await adminService.getMovieDetail(id);
    
    if (!movie) {
      return sendError(res, 'Phim không tồn tại', 404);
    }
    
    return sendSuccess(res, 'Lấy thông tin phim thành công', movie);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.createMovie = async (req, res) => {
  try {
    const data = req.body;
    
    const movie = await adminService.createMovie(data);
    
    return sendSuccess(res, 'Thêm phim thành công', movie, 201);
  } catch (error) {
    // Log để dễ truy vết lỗi validation từ Sequelize (unique, enum, not-null)
    console.error('Create movie error:', error);

    // Nếu là lỗi validation của Sequelize, trả chi tiết hơn
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const details = error.errors?.map(e => `${e.path}: ${e.message}`) || [];
      return sendError(res, details.join('; ') || error.message || 'Validation error', 400, details);
    }

    return sendError(res, error.message || 'Lỗi khi tạo phim', 400);
  }
};

exports.updateMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    const movie = await adminService.updateMovie(id, data);
    
    return sendSuccess(res, 'Cập nhật phim thành công', movie);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    
    await adminService.deleteMovie(id);
    
    return sendSuccess(res, 'Xóa phim thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Upload video cho phim lẻ
exports.uploadMovieVideo = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, 'Vui lòng chọn file video', 400);
    }

    // Trả về đường dẫn file đã upload
    const videoUrl = `/uploads/videos/${req.file.filename}`;
    
    return sendSuccess(res, 'Upload video thành công', {
      filename: req.file.filename,
      path: req.file.path,
      url: videoUrl,
      size: req.file.size,
      mimetype: req.file.mimetype
    }, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Upload video cho tập phim (series)
exports.uploadEpisodeVideo = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, 'Vui lòng chọn file video', 400);
    }

    // Trả về đường dẫn file đã upload
    const videoUrl = `/uploads/videos/${req.file.filename}`;
    
    return sendSuccess(res, 'Upload video tập phim thành công', {
      filename: req.file.filename,
      path: req.file.path,
      url: videoUrl,
      size: req.file.size,
      mimetype: req.file.mimetype
    }, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Comment Management
exports.getComments = async (req, res) => {
  try {
    const { page = 1, limit = 20, MaPhim, MaNguoiDung } = req.query;
    
    const comments = await adminService.getComments({
      page: parseInt(page),
      limit: parseInt(limit),
      MaPhim,
      MaNguoiDung
    });
    
    return sendSuccess(res, 'Lấy danh sách bình luận thành công', comments);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    
    await adminService.deleteComment(id);
    
    return sendSuccess(res, 'Xóa bình luận thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.approveComment = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const comment = await adminService.approveComment(id, adminId);
    return sendSuccess(res, 'Duyệt bình luận thành công', comment);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.rejectComment = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    const comment = await adminService.rejectComment(id, adminId);
    return sendSuccess(res, 'Từ chối bình luận thành công', comment);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    
    return sendSuccess(res, 'Lấy thống kê thành công', stats);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getRevenueStats = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    
    const stats = await adminService.getRevenueStats({
      startDate,
      endDate,
      groupBy
    });
    
    return sendSuccess(res, 'Lấy thống kê doanh thu thành công', stats);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getMovieStats = async (req, res) => {
  try {
    const { period = '30days' } = req.query;
    
    const stats = await adminService.getMovieStats(period);
    
    return sendSuccess(res, 'Lấy thống kê phim thành công', stats);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Subscription Management
exports.getSubscriptions = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, plan } = req.query;
    
    const { Subscription, User, Payment } = require('../models');
    const { Op } = require('sequelize');
    const sequelize = require('../config/database');
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    
    if (status) {
      where.TrangThai = status === 'active' ? 'active' : 'expired';
    }
    if (plan) {
      where.LoaiGoi = plan;
    }
    
    // Query subscriptions với raw SQL để tránh lỗi
    const [rows] = await sequelize.query(`
      SELECT 
        s.MaDangKy,
        s.MaNguoiDung,
        s.MaGoiDichVu,
        s.LoaiGoi,
        s.TenGoiDichVu,
        s.GiaTien as GiaTienSub,
        s.NgayBatDau,
        s.NgayKetThuc,
        s.TrangThai,
        s.TuDongGiaHan,
        s.NgayTao,
        u.HoTen,
        u.Email,
        p.SoTien,
        p.PhuongThucThanhToan,
        p.TrangThai as TrangThaiThanhToan,
        p.NgayThanhToan
      FROM DANGKYGOI s
      LEFT JOIN NGUOIDUNG u ON s.MaNguoiDung = u.MaNguoiDung
      LEFT JOIN THANHTOAN p ON s.MaDangKy = p.MaDangKy AND p.TrangThai = 'completed'
      ${status ? `WHERE s.TrangThai = '${status === 'active' ? 'active' : 'expired'}'` : ''}
      ORDER BY s.NgayTao DESC
      LIMIT ${parseInt(limit)} OFFSET ${offset}
    `);
    
    const [[{ total }]] = await sequelize.query(`
      SELECT COUNT(*) as total FROM DANGKYGOI s
      ${status ? `WHERE s.TrangThai = '${status === 'active' ? 'active' : 'expired'}'` : ''}
    `);
    
    // Map data
    const mappedSubscriptions = rows.map(row => ({
      id: row.MaDangKy,
      userId: row.MaNguoiDung,
      planId: row.MaGoiDichVu,
      userName: row.HoTen || '-',
      email: row.Email || '-',
      plan: row.TenGoiDichVu || row.LoaiGoi || '-',
      planType: row.LoaiGoi,
      amount: parseFloat(row.SoTien) || parseFloat(row.GiaTienSub) || 0,
      paymentMethod: row.PhuongThucThanhToan || '-',
      paymentStatus: row.TrangThaiThanhToan || 'pending',
      paymentDate: row.NgayThanhToan || row.NgayTao,
      startDate: row.NgayBatDau,
      expiryDate: row.NgayKetThuc,
      status: row.TrangThai || 'active',
      autoRenew: row.TuDongGiaHan || false,
      createdAt: row.NgayTao
    }));
    
    console.log('✅ Loaded', mappedSubscriptions.length, 'subscriptions');
    if (mappedSubscriptions.length > 0) {
      console.log('📊 First subscription amount:', mappedSubscriptions[0].amount);
    }
    
    return sendSuccess(res, 'Lấy danh sách gói đăng ký thành công', {
      subscriptions: mappedSubscriptions,
      pagination: {
        total: parseInt(total),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('❌ Error in getSubscriptions:', error);
    return sendError(res, error.message);
  }
};

exports.getSubscriptionStats = async (req, res) => {
  try {
    const sequelize = require('../config/database');
    const now = new Date();
    const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    // Tổng doanh thu từ payments completed
    const [[{ totalRevenue }]] = await sequelize.query(`
      SELECT COALESCE(SUM(SoTien), 0) as totalRevenue
      FROM THANHTOAN
      WHERE TrangThai = 'completed'
    `);
    
    // Doanh thu tháng này
    const [[{ monthlyRevenue }]] = await sequelize.query(`
      SELECT COALESCE(SUM(SoTien), 0) as monthlyRevenue
      FROM THANHTOAN
      WHERE TrangThai = 'completed'
        AND NgayThanhToan >= '${firstDayThisMonth.toISOString().slice(0, 19).replace('T', ' ')}'
    `);
    
    // Gói đang hoạt động (active và chưa hết hạn)
    const [[{ activeSubscriptions }]] = await sequelize.query(`
      SELECT COUNT(*) as activeSubscriptions
      FROM DANGKYGOI
      WHERE TrangThai = 'active'
        AND NgayKetThuc > NOW()
    `);
    
    // Sắp hết hạn (7 ngày)
    const [[{ expiringSoon }]] = await sequelize.query(`
      SELECT COUNT(*) as expiringSoon
      FROM DANGKYGOI
      WHERE TrangThai = 'active'
        AND NgayKetThuc > NOW()
        AND NgayKetThuc <= '${sevenDaysFromNow.toISOString().slice(0, 19).replace('T', ' ')}'
    `);
    
    console.log('📊 Stats:', {
      totalRevenue: parseFloat(totalRevenue),
      monthlyRevenue: parseFloat(monthlyRevenue),
      activeSubscriptions: parseInt(activeSubscriptions),
      expiringSoon: parseInt(expiringSoon)
    });
    
    return sendSuccess(res, 'Lấy thống kê gói đăng ký thành công', {
      totalRevenue: parseFloat(totalRevenue) || 0,
      monthlyRevenue: parseFloat(monthlyRevenue) || 0,
      activeSubscriptions: parseInt(activeSubscriptions) || 0,
      expiringSoon: parseInt(expiringSoon) || 0
    });
  } catch (error) {
    console.error('❌ Error in getSubscriptionStats:', error);
    return sendError(res, error.message);
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await adminService.cancelSubscription(id);
    return sendSuccess(res, 'Hủy gói đăng ký thành công', subscription);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Export Reports
exports.exportRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await adminService.getRevenueReport({ startDate, endDate });
    
    return sendSuccess(res, 'Lấy báo cáo doanh thu thành công', report);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.exportUsersReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await adminService.getUsersReport({ startDate, endDate });
    
    return sendSuccess(res, 'Lấy báo cáo người dùng thành công', report);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.exportSubscriptionsReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await adminService.getSubscriptionsReport({ startDate, endDate });
    
    return sendSuccess(res, 'Lấy báo cáo đăng ký thành công', report);
  } catch (error) {
    return sendError(res, error.message);
  }
};