const { User, Movie, Comment, Payment, Subscription, WatchHistory, Rating, Episode, Category, Genre } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const moment = require('moment');
const { mapMovie } = require('./movieService');

// Helper: Map User to English
const mapUser = (user) => {
  if (!user) return null;
  const data = user.toJSON ? user.toJSON() : user;
  return {
    id: data.MaNguoiDung,
    email: data.Email,
    fullName: data.HoTen,
    avatar: data.AnhDaiDien,
    phone: data.SoDienThoai,
    role: data.VaiTro,
    subscriptionStatus: data.TrangThaiDangKy,
    subscriptionEndDate: data.NgayKetThucDangKy,
    emailVerified: data.EmailDaXacThuc,
    isActive: data.TrangThaiHoatDong,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat,
    // Include associations if present
    subscriptions: data.DangKyGoi?.map(s => mapSubscription(s)),
    payments: data.ThanhToan?.map(p => mapPayment(p))
  };
};

// Helper: Map Subscription to English
const mapSubscription = (subscription) => {
  if (!subscription) return null;
  const data = subscription.toJSON ? subscription.toJSON() : subscription;
  return {
    id: data.MaDangKy,
    userId: data.MaNguoiDung,
    planId: data.MaGoiDichVu,
    planType: data.LoaiGoi,
    planName: data.TenGoiDichVu,
    price: data.GoiDichVu?.GiaTien || null,
    amount: data.GoiDichVu?.GiaTien || null,
    startDate: data.NgayBatDau,
    endDate: data.NgayKetThuc,
    status: data.TrangThai,
    autoRenew: data.TuDongGiaHan,
    paymentId: data.MaThanhToan,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};

// Helper: Map Payment to English
const mapPayment = (payment) => {
  if (!payment) return null;
  const data = payment.toJSON ? payment.toJSON() : payment;
  return {
    id: data.MaThanhToan,
    userId: data.MaNguoiDung,
    subscriptionId: data.MaDangKy,
    transactionId: data.MaGiaoDich,
    planType: data.LoaiGoi,
    planName: data.TenGoiDichVu,
    amount: data.SoTien,
    currency: data.DonViTien,
    paymentMethod: data.PhuongThucThanhToan,
    status: data.TrangThai,
    note: data.GhiChu,
    ipAddress: data.DiaChiIP,
    userAgent: data.ThongTinTrinh,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};

// Helper: Map Comment to English
const mapComment = (comment) => {
  if (!comment) return null;
  const data = comment.toJSON ? comment.toJSON() : comment;
  return {
    id: data.MaBinhLuan,
    movieId: data.MaPhim,
    userId: data.MaNguoiDung,
    parentCommentId: data.MaBinhLuanCha,
    content: data.NoiDung,
    rating: data.DiemDanhGia,
    isEdited: data.DaChinhSua,
    status: data.TrangThai,
    likesCount: data.SoLuotThich,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat,
    user: data.NguoiDung ? mapUser(data.NguoiDung) : null,
    movie: data.Phim ? {
      id: data.Phim.MaPhim,
      name: data.Phim.TieuDe
    } : null
  };
};

// Normalize incoming movie payload to avoid Sequelize validation errors (empty strings, invalid dates)
// Maps English field names from frontend to Vietnamese DB field names
const sanitizeMoviePayload = (data = {}) => {
  const toNullIfEmpty = (value) => (value === '' || value === undefined ? null : value);
  const parseIntOr = (value, fallback = null) => {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  };
  const parseFloatOr = (value, fallback = null) => {
    const parsed = parseFloat(value);
    return Number.isNaN(parsed) ? fallback : parsed;
  };
  const normalizeDate = (value) => {
    if (!value) return null;
    const dt = new Date(value);
    return Number.isNaN(dt.getTime()) ? null : dt;
  };

  return {
    TieuDe: (data.title || data.TieuDe)?.trim() || data.title || data.TieuDe,
    TieuDeGoc: toNullIfEmpty(data.originalTitle || data.TieuDeGoc)?.trim() || toNullIfEmpty(data.originalTitle || data.TieuDeGoc),
    TomTat: toNullIfEmpty(data.overview || data.TomTat),
    DuongDanPoster: toNullIfEmpty(data.posterPath || data.DuongDanPoster)?.trim() || toNullIfEmpty(data.posterPath || data.DuongDanPoster),
    DuongDanBackdrop: toNullIfEmpty(data.backdropPath || data.DuongDanBackdrop)?.trim() || toNullIfEmpty(data.backdropPath || data.DuongDanBackdrop),
    DuongDanTrailer: toNullIfEmpty(data.trailerUrl || data.trailerPath || data.DuongDanTrailer)?.trim() || toNullIfEmpty(data.trailerUrl || data.trailerPath || data.DuongDanTrailer),
    NgonNgu: data.language || data.NgonNgu || 'vi',
    TrangThai: data.status || data.TrangThai || 'Released',
    MaTMDB: parseIntOr(data.tmdbId || data.MaTMDB, null),
    ThoiLuong: parseIntOr(data.runtime || data.ThoiLuong, null),
    DiemDanhGia: parseFloatOr(data.voteAverage || data.DiemDanhGia, 0),
    SoLuotDanhGia: parseIntOr(data.voteCount || data.SoLuotDanhGia, 0),
    NgayPhatHanh: normalizeDate(data.releaseDate || data.NgayPhatHanh),
    LinkEmbed: toNullIfEmpty(data.linkEmbed || data.LinkEmbed)?.trim() || toNullIfEmpty(data.linkEmbed || data.LinkEmbed),
    LoaiPhim: data.type || data.LoaiPhim || 'single',
    TrangThaiHoatDong: data.isActive !== undefined ? Boolean(data.isActive) : (data.TrangThaiHoatDong !== undefined ? data.TrangThaiHoatDong : true)
  };
};

// User Management
exports.getUsers = async ({ page, limit, search, VaiTro, status }) => {
  const offset = (page - 1) * limit;
  let where = {};
  
  if (search) {
    where[Op.or] = [
      { Email: { [Op.like]: `%${search}%` } },
      { HoTen: { [Op.like]: `%${search}%` } }
    ];
  }
  
  if (VaiTro) {
    where.VaiTro = VaiTro;
  }
  
  if (status === 'active') {
    where.TrangThaiHoatDong = true;
  } else if (status === 'inactive') {
    where.TrangThaiHoatDong = false;
  }
  
  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['MatKhau'] },
    order: [['NgayTao', 'DESC']],
    limit,
    offset
  });
  
  return {
    users: rows.map(u => mapUser(u)),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getUserById = async (MaNguoiDung) => {
  const user = await User.findByPk(MaNguoiDung, {
    attributes: { exclude: ['MatKhau'] },
    include: [
      {
        model: Subscription,
        as: 'DangKyGoi',
        limit: 5,
        order: [['NgayTao', 'DESC']]
      },
      {
        model: Payment,
        as: 'ThanhToan',
        limit: 5,
        order: [['NgayTao', 'DESC']]
      }
    ]
  });
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  return mapUser(user);
};

exports.updateUser = async (MaNguoiDung, data) => {
  const user = await User.findByPk(MaNguoiDung);
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  const { HoTen, SoDienThoai, VaiTro, TrangThaiDangKy, NgayKetThucDangKy } = data;
  
  await user.update({
    HoTen,
    SoDienThoai,
    VaiTro,
    TrangThaiDangKy,
    NgayKetThucDangKy
  });
  
  return mapUser(user);
};

exports.deleteUser = async (MaNguoiDung) => {
  const user = await User.findByPk(MaNguoiDung);
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  if (user.VaiTro === 'admin') {
    throw new Error('Không thể xóa tài khoản admin');
  }
  
  await user.destroy();
};

exports.toggleUserStatus = async (MaNguoiDung) => {
  const user = await User.findByPk(MaNguoiDung);
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  await user.update({
    TrangThaiHoatDong: !user.TrangThaiHoatDong
  });
  
  return mapUser(user);
};

exports.updateUserRole = async (MaNguoiDung, VaiTro) => {
  const user = await User.findByPk(MaNguoiDung);
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  if (!['admin', 'user'].includes(VaiTro)) {
    throw new Error('Role không hợp lệ');
  }
  await user.update({ VaiTro });
  return mapUser(user);
};

exports.setUserActive = async (MaNguoiDung, isActive) => {
  const user = await User.findByPk(MaNguoiDung);
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  await user.update({ TrangThaiHoatDong: isActive });
  return mapUser(user);
};

// Movie Management
exports.getMovies = async ({ page = 1, limit = 20, search, type, status, year }) => {
  const offset = (page - 1) * limit;

  // Build conditions safely (avoid overwriting keys like Op.or)
  const conditions = [];

  if (search) {
    conditions.push({
      [Op.or]: [
        { TieuDe: { [Op.like]: `%${search}%` } },
        { TieuDeGoc: { [Op.like]: `%${search}%` } },
        { TomTat: { [Op.like]: `%${search}%` } }
      ]
    });
  }

  if (type) {
    conditions.push({ LoaiPhim: type });
  }

  if (status) {
    conditions.push({ TrangThai: status });
  }

  if (year) {
    const yearNum = parseInt(year, 10);
    if (!Number.isNaN(yearNum)) {
      conditions.push({
        [Op.or]: [
          sequelize.where(sequelize.fn('YEAR', sequelize.col('NgayPhatHanh')), Op.eq, yearNum),
          sequelize.where(sequelize.fn('YEAR', sequelize.col('NgayTao')), Op.eq, yearNum)
        ]
      });
    }
  }

  const where = conditions.length ? { [Op.and]: conditions } : {};

  const { rows, count } = await Movie.findAndCountAll({
    where,
    include: [
      {
        model: Genre,
        as: 'TheLoai',
        attributes: ['MaTheLoai', 'TenTheLoai', 'Slug'],
        through: { attributes: [] }
      },
      {
        model: Episode,
        as: 'TapPhim',
        attributes: ['MaTapPhim', 'SoMua', 'SoTapPhim', 'LinkEmbed', 'TrangThaiHoatDong'],
        separate: true,
        order: [['SoMua', 'ASC'], ['SoTapPhim', 'ASC']]
      }
    ],
    attributes: {
      // Some databases lack legacy counters; exclude to avoid "unknown column" errors
      exclude: ['numberOfEpisodes', 'numberOfSeasons']
    },
    order: [['NgayTao', 'DESC']],
    limit,
    offset,
    distinct: true
  });
  
  return {
    data: rows.map(mapMovie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    },
    totalPages: Math.ceil(count / limit)
  };
};

exports.getMovieDetail = async (MaPhim) => {
  const movie = await Movie.findByPk(MaPhim, {
    include: [
      {
        model: Genre,
        as: 'TheLoai',
        attributes: ['MaTheLoai', 'TenTheLoai', 'Slug', 'MaTMDB'],
        through: { attributes: [] }
      },
      {
        model: Episode,
        as: 'TapPhim',
        attributes: ['MaTapPhim', 'SoMua', 'SoTapPhim', 'TieuDe', 'LinkEmbed', 'ThoiLuong', 'TrangThaiHoatDong', 'NgayTao'],
        order: [['SoMua', 'ASC'], ['SoTapPhim', 'ASC']]
      }
    ],
    attributes: {
      exclude: ['numberOfEpisodes', 'numberOfSeasons']
    }
  });
  
  if (!movie) {
    throw new Error('Phim không tồn tại');
  }
  
  return mapMovie(movie);
};

exports.createMovie = async (data) => {
  const { episodes, genreIds, ...raw } = data;
  
  // Normalize incoming fields
  const movieData = sanitizeMoviePayload(raw);
  if (!movieData.LoaiPhim || !['single', 'series'].includes(movieData.LoaiPhim)) {
    movieData.LoaiPhim = 'single';
  }
  
  // Handle linkEmbed for single movies
  if (movieData.LoaiPhim === 'single') {
    movieData.LinkEmbed = movieData.LinkEmbed || null;
  } else {
    // For series, clear single movie streaming fields
    movieData.LinkEmbed = null;
  }
  
  // Create the movie
  const movie = await Movie.create(movieData);
  
  // Create genre relationships
  if (genreIds && Array.isArray(genreIds) && genreIds.length > 0) {
    await movie.setTheLoai(genreIds);
  }
  
  // If episodes are provided, create them
  if (episodes && Array.isArray(episodes) && episodes.length > 0) {
    const episodesToCreate = episodes.map(ep => ({
      MaPhim: movie.MaPhim,
      SoMua: ep.seasonNumber || 1,
      SoTapPhim: ep.episodeNumber || 1,
      LinkEmbed: ep.linkEmbed?.trim() || null,
      TrangThaiHoatDong: true
    }));
    
    await Episode.bulkCreate(episodesToCreate);
  } else if (movieData.LoaiPhim === 'single' && !movieData.MaTMDB && !movieData.LinkEmbed) {
    // Auto-create a default episode for single movies without streaming links
    // This allows the movie to be editable later
    await Episode.create({
      MaPhim: movie.MaPhim,
      SoMua: 1,
      SoTapPhim: 1,
      TrangThaiHoatDong: true
    });
  }
  
  // Reload with associations
  const { Genre } = require('../models');
  await movie.reload({
    include: [{ model: Genre, as: 'TheLoai' }]
  });
  
  return mapMovie(movie);
};

exports.updateMovie = async (MaPhim, data) => {
  const movie = await Movie.findByPk(MaPhim);
  
  if (!movie) {
    throw new Error('Không tìm thấy phim');
  }
  
  // Extract genreIds from data
  const { genreIds, ...update } = data;
  const normalizedUpdate = sanitizeMoviePayload(update);
  
  // Normalize incoming fields
  if (normalizedUpdate.LoaiPhim && !['single', 'series'].includes(normalizedUpdate.LoaiPhim)) {
    delete normalizedUpdate.LoaiPhim; // ignore invalid type
  }
  
  // Handle linkEmbed based on type
  if (normalizedUpdate.LoaiPhim === 'single' || (!normalizedUpdate.LoaiPhim && movie.LoaiPhim === 'single')) {
    // Keep linkEmbed for single movies
    normalizedUpdate.LinkEmbed = normalizedUpdate.LinkEmbed !== undefined ? normalizedUpdate.LinkEmbed : movie.LinkEmbed;
  } else if (normalizedUpdate.LoaiPhim === 'series' || (!normalizedUpdate.LoaiPhim && movie.LoaiPhim === 'series')) {
    // Clear linkEmbed for series (episodes handle this)
    normalizedUpdate.LinkEmbed = null;
  }
  
  await movie.update(normalizedUpdate);
  
  // Update genre relationships
  if (genreIds && Array.isArray(genreIds)) {
    await movie.setTheLoai(genreIds);
  }
  
  // Reload with associations
  const { Genre } = require('../models');
  await movie.reload({
    include: [{ model: Genre, as: 'TheLoai' }]
  });
  
  return mapMovie(movie);
};

exports.deleteMovie = async (MaPhim) => {
  const movie = await Movie.findByPk(MaPhim);
  
  if (!movie) {
    throw new Error('Không tìm thấy phim');
  }
  
  await movie.destroy();
};

// Comment Management
exports.getComments = async ({ page, limit, MaPhim, MaNguoiDung }) => {
  const offset = (page - 1) * limit;
  let where = {};
  
  if (MaPhim) where.MaPhim = MaPhim;
  if (MaNguoiDung) where.MaNguoiDung = MaNguoiDung;
  
  const { rows, count } = await Comment.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'NguoiDung',
        attributes: ['MaNguoiDung', 'HoTen', 'Email']
      },
      {
        model: Movie,
        as: 'Phim',
        attributes: ['MaPhim', 'TieuDe']
      }
    ],
    order: [['NgayTao', 'DESC']],
    limit,
    offset
  });
  
  return {
    comments: rows.map(c => mapComment(c)),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.deleteComment = async (MaBinhLuan) => {
  const comment = await Comment.findByPk(MaBinhLuan);
  
  if (!comment) {
    throw new Error('Không tìm thấy bình luận');
  }
  
  await comment.destroy();
};

// Comment moderation
exports.approveComment = async (MaBinhLuan, MaNguoiDung) => {
  const comment = await Comment.findByPk(MaBinhLuan);
  if (!comment) throw new Error('Không tìm thấy bình luận');
  await comment.update({ TrangThai: 'approved' });
  // Optional: log activity
  try {
    const ActivityLogService = require('./activityLogService');
    await ActivityLogService.createLog(MaNguoiDung, 'APPROVE', 'COMMENTS', { MaBinhLuan }, {});
  } catch {}
  return mapComment(comment);
};

exports.rejectComment = async (MaBinhLuan, MaNguoiDung) => {
  const comment = await Comment.findByPk(MaBinhLuan);
  if (!comment) throw new Error('Không tìm thấy bình luận');
  await comment.update({ TrangThai: 'rejected' });
  // Optional: log activity
  try {
    const ActivityLogService = require('./activityLogService');
    await ActivityLogService.createLog(MaNguoiDung, 'REJECT', 'COMMENTS', { MaBinhLuan }, {});
  } catch {}
  return mapComment(comment);
};

// Statistics
exports.getDashboardStats = async () => {
  const today = moment().startOf('day').toDate();
  const thirtyDaysAgo = moment().subtract(30, 'days').startOf('day').toDate();
  
  // Total counts
  const [
    totalUsers,
    totalMovies,
    totalPayments,
    activeSubscriptions,
    totalComments,
    totalRatings,
  ] = await Promise.all([
    User.count(),
    Movie.count({ where: { TrangThaiHoatDong: true } }),
    Payment.count({ where: { TrangThai: 'completed' } }),
    Subscription.count({
      where: {
        TrangThai: 'active',
        NgayKetThuc: { [Op.gt]: new Date() }
      }
    }),
    Comment.count(),
    Rating.count(),
  ]);
  
  // New users today
  const newUsersToday = await User.count({
    where: {
      NgayTao: { [Op.gte]: today }
    }
  });

  // Movie type counts
  const [singleMovies, seriesMovies] = await Promise.all([
    Movie.count({ where: { LoaiPhim: 'single' } }),
    Movie.count({ where: { LoaiPhim: 'series' } })
  ]);

  // Episodes and Categories
  const [totalEpisodes, totalCategories] = await Promise.all([
    Episode.count({ where: { TrangThaiHoatDong: true } }),
    Category.count({ where: { TrangThaiHoatDong: true } })
  ]);

  // Active users (users with activity in last 30 days)
  const activeUsers = await WatchHistory.count({
    distinct: true,
    col: 'MaNguoiDung',
    where: {
      LanXemCuoi: { [Op.gte]: thirtyDaysAgo }
    }
  });

  // Average rating
  const averageRatingResult = await Rating.findOne({
    attributes: [
      [sequelize.fn('AVG', sequelize.col('DiemDanhGia')), 'avgRating']
    ],
    raw: true
  });
  const averageRating = parseFloat(averageRatingResult?.avgRating || 0).toFixed(1);

  // Revenue stats
  const revenueStats = await Payment.findOne({
    where: {
      TrangThai: 'completed',
      NgayThanhToan: { [Op.gte]: thirtyDaysAgo }
    },
    attributes: [
      [sequelize.fn('SUM', sequelize.col('SoTien')), 'totalRevenue'],
      [sequelize.fn('COUNT', sequelize.col('MaThanhToan')), 'totalTransactions'],
      [sequelize.fn('MAX', sequelize.col('NgayThanhToan')), 'lastTransactionDate']
    ],
    raw: true
  });

  // Average transaction
  const averageTransaction = revenueStats.totalRevenue && revenueStats.totalTransactions 
    ? Math.round(revenueStats.totalRevenue / revenueStats.totalTransactions)
    : 0;

  // Subscriptions expiring soon (within 7 days)
  const expiringDate = moment().add(7, 'days').toDate();
  const expiringSoon = await Subscription.count({
    where: {
      TrangThai: 'active',
      NgayKetThuc: {
        [Op.between]: [new Date(), expiringDate]
      }
    }
  });

  // Plan breakdown
  const planBreakdown = await Subscription.findAll({
    attributes: [
      'LoaiGoi',
      [sequelize.fn('COUNT', sequelize.col('MaDangKy')), 'count']
    ],
    where: {
      TrangThai: 'active',
      NgayKetThuc: { [Op.gt]: new Date() }
    },
    group: ['LoaiGoi'],
    order: [[sequelize.fn('COUNT', sequelize.col('MaDangKy')), 'DESC']],
    raw: true
  });

  // Inactive subscriptions
  const inactiveSubscriptions = await Subscription.count({
    where: {
      TrangThai: { [Op.in]: ['expired', 'cancelled'] }
    }
  });

  // Most viewed movies (last 30 days)
  const mostViewedRaw = await WatchHistory.findAll({
    where: {
      LanXemCuoi: { [Op.gte]: thirtyDaysAgo }
    },
    attributes: [
      'MaPhim',
      [sequelize.fn('COUNT', sequelize.col('MaNguoiDung')), 'viewCount']
    ],
    include: [{
      model: Movie,
      as: 'Phim',
      attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster']
    }],
    group: ['MaPhim', 'Phim.MaPhim'],
    order: [[sequelize.fn('COUNT', sequelize.col('MaNguoiDung')), 'DESC']],
    limit: 10,
    raw: true
  });

  const mostViewedMovies = mostViewedRaw.map(row => ({
    id: row['Phim.MaPhim'] || row.MaPhim,
    title: row['Phim.TieuDe'],
    posterPath: row['Phim.DuongDanPoster'],
    viewCount: parseInt(row.viewCount || 0)
  }));

  // Total views
  const totalViewsResult = await WatchHistory.count();

  return {
    overview: {
      totalUsers,
      newUsersToday,
      totalMovies,
      totalViews: totalViewsResult,
      totalComments,
      activeSubscriptions,
      totalEpisodes,
      totalCategories,
    },
    revenue: {
      last30Days: parseFloat(revenueStats.totalRevenue || 0),
      transactions: parseInt(revenueStats.totalTransactions || 0),
      averageTransaction: averageTransaction,
      lastTransactionDate: revenueStats.lastTransactionDate
    },
    subscriptions: {
      active: activeSubscriptions,
      inactive: inactiveSubscriptions,
      expiringSoon: expiringSoon,
      planBreakdown: planBreakdown.map(p => ({
        name: p.LoaiGoi,
        count: parseInt(p.count || 0)
      }))
    },
    engagement: {
      totalComments,
      totalRatings,
      averageRating: parseFloat(averageRating),
      activeUsers,
    },
    content: {
      totalMovies,
      singleMovies,
      seriesMovies,
      totalEpisodes,
      activeCategories: totalCategories,
    },
    mostViewedMovies,
    recentActivity: []
  };
};

exports.getRevenueStats = async ({ startDate, endDate, groupBy = 'day' }) => {
  try {
    const start = startDate ? moment(startDate).startOf('day').toDate() : moment().subtract(30, 'days').startOf('day').toDate();
    const end = endDate ? moment(endDate).endOf('day').toDate() : moment().endOf('day').toDate();
    
    console.log('[getRevenueStats] Query range:', { start, end });
    
    let dateFormat;
    if (groupBy === 'day') {
      dateFormat = '%Y-%m-%d';
    } else if (groupBy === 'month') {
      dateFormat = '%Y-%m';
    } else {
      dateFormat = '%Y';
    }
    
    const stats = await Payment.findAll({
      where: {
        TrangThai: 'completed',
        NgayThanhToan: {
          [Op.between]: [start, end]
        }
      },
      attributes: [
        [sequelize.fn('DATE_FORMAT', sequelize.col('NgayThanhToan'), dateFormat), 'date'],
        [sequelize.fn('SUM', sequelize.col('SoTien')), 'revenue'],
        [sequelize.fn('COUNT', sequelize.col('MaThanhToan')), 'count']
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('NgayThanhToan'), dateFormat)],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('NgayThanhToan'), dateFormat), 'ASC']],
      raw: true,
      subQuery: false
    });
    
    console.log('[getRevenueStats] Found records:', stats?.length || 0, stats);
    if (stats && stats.length > 0) {
      return (stats || []).map(stat => ({
        ...stat,
        revenue: parseFloat(stat.revenue) || 0,
        count: parseInt(stat.count) || 0
      }));
    }

    // Fallback: nếu bảng payments chưa có payment_date (dữ liệu cũ) thì dùng subscriptions trong khoảng thời gian
    const subStats = await Subscription.findAll({
      where: {
        TrangThai: 'active',
        NgayBatDau: {
          [Op.between]: [start, end]
        }
      },
      attributes: [
        [sequelize.fn('DATE_FORMAT', sequelize.col('NgayBatDau'), dateFormat), 'date'],
        [sequelize.fn('SUM', sequelize.col('GiaTien')), 'revenue'],
        [sequelize.fn('COUNT', sequelize.col('MaDangKy')), 'count']
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('NgayBatDau'), dateFormat)],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('NgayBatDau'), dateFormat), 'ASC']],
      raw: true,
      subQuery: false
    });

    console.log('[getRevenueStats] Fallback subscriptions records:', subStats?.length || 0, subStats);

    return (subStats || []).map(stat => ({
      ...stat,
      revenue: parseFloat(stat.revenue) || 0,
      count: parseInt(stat.count) || 0
    }));
  } catch (error) {
    console.error('Error in getRevenueStats:', error);
    return [];
  }
};

exports.getMovieStats = async (period = '30days') => {
  try {
    let startDate;
    
    if (period === '7days') {
      startDate = moment().subtract(7, 'days').toDate();
    } else if (period === '30days') {
      startDate = moment().subtract(30, 'days').toDate();
    } else {
      startDate = moment().subtract(90, 'days').toDate();
    }
    
    // Most viewed movies in period
    const mostViewed = await WatchHistory.findAll({
      where: {
        LanXemCuoi: { [Op.gte]: startDate }
      },
      attributes: [
        'MaPhim',
        [sequelize.fn('COUNT', sequelize.col('MaLichSuXem')), 'viewCount']
      ],
      group: ['MaPhim'],
      order: [[sequelize.fn('COUNT', sequelize.col('MaLichSuXem')), 'DESC']],
      limit: 10,
      include: [{
        model: Movie,
        as: 'Phim',
        attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster', 'DiemDanhGia'],
        required: true
      }],
      raw: true,
      subQuery: false
    });
    
    // Newly added movies
    const newMovies = await Movie.findAll({
      where: {
        NgayTao: { [Op.gte]: startDate },
        TrangThaiHoatDong: true
      },
      order: [['NgayTao', 'DESC']],
      limit: 10
    });
    
    return {
      mostViewed: (mostViewed || []).map(m => ({
        ...m,
        viewCount: parseInt(m.viewCount) || 0
      })),
      newMovies: newMovies || [],
      period
    };
  } catch (error) {
    console.error('Error in getMovieStats:', error);
    return {
      mostViewed: [],
      newMovies: [],
      period
    };
  }
};

exports.cancelSubscription = async (MaDangKy) => {
  const subscription = await Subscription.findByPk(MaDangKy);
  if (!subscription) {
    throw new Error('Không tìm thấy gói đăng ký');
  }
  await subscription.update({
    TrangThai: 'cancelled',
    NgayKetThuc: new Date()
  });
  return mapSubscription(subscription);
};

// Export Reports
exports.getRevenueReport = async ({ startDate, endDate }) => {
  try {
    const start = startDate ? moment(startDate).startOf('day').toDate() : moment().subtract(30, 'days').startOf('day').toDate();
    const end = endDate ? moment(endDate).endOf('day').toDate() : moment().endOf('day').toDate();
    
    const payments = await Payment.findAll({
      where: {
        TrangThai: 'completed',
        NgayThanhToan: {
          [Op.between]: [start, end]
        }
      },
      include: [
        {
          model: User,
          as: 'NguoiDung',
          attributes: ['MaNguoiDung', 'Email', 'HoTen'],
          required: true
        }
      ],
      order: [['NgayThanhToan', 'DESC']],
      raw: true,
      subQuery: false
    });
    
    return (payments || []).map(p => ({
      date: p.NgayThanhToan ? moment(p.NgayThanhToan).format('YYYY-MM-DD HH:mm:ss') : 'N/A',
      MaNguoiDung: p['NguoiDung.MaNguoiDung'] || 0,
      userEmail: p['NguoiDung.Email'] || 'N/A',
      userName: p['NguoiDung.HoTen'] || 'N/A',
      amount: parseFloat(p.SoTien) || 0,
      method: p.PhuongThucThanhToan || 'N/A',
      planType: p.TenGoiDichVu || 'N/A',
      status: p.TrangThai || 'completed'
    }));
  } catch (error) {
    console.error('Error in getRevenueReport:', error);
    return [];
  }
};

exports.getUsersReport = async ({ startDate, endDate }) => {
  try {
    const start = startDate ? moment(startDate).startOf('day').toDate() : moment().subtract(30, 'days').startOf('day').toDate();
    const end = endDate ? moment(endDate).endOf('day').toDate() : moment().endOf('day').toDate();
    
    const users = await User.findAll({
      where: {
        NgayTao: {
          [Op.between]: [start, end]
        }
      },
      attributes: ['MaNguoiDung', 'Email', 'HoTen', 'VaiTro', 'TrangThaiHoatDong', 'NgayTao'],
      include: [
        {
          model: Subscription,
          as: 'DangKyGoi',
          where: { TrangThai: 'active' },
          required: false,
          attributes: ['LoaiGoi', 'NgayBatDau', 'NgayKetThuc']
        }
      ],
      order: [['NgayTao', 'DESC']],
      raw: true,
      subQuery: false
    });
    
    return (users || []).map(u => ({
      id: u.MaNguoiDung || 0,
      email: u.Email || 'N/A',
      fullName: u.HoTen || 'N/A',
      VaiTro: u.VaiTro || 'user',
      status: u.TrangThaiHoatDong ? 'Hoạt động' : 'Bị khóa',
      registeredDate: u.NgayTao ? moment(u.NgayTao).format('YYYY-MM-DD HH:mm:ss') : 'N/A',
      currentPlan: u['DangKyGoi.LoaiGoi'] || 'Miễn phí',
      planEndDate: u['DangKyGoi.NgayKetThuc'] ? moment(u['DangKyGoi.NgayKetThuc']).format('YYYY-MM-DD') : 'N/A'
    }));
  } catch (error) {
    console.error('Error in getUsersReport:', error);
    return [];
  }
};

exports.getSubscriptionsReport = async ({ startDate, endDate }) => {
  try {
    const start = startDate ? moment(startDate).startOf('day').toDate() : moment().subtract(30, 'days').startOf('day').toDate();
    const end = endDate ? moment(endDate).endOf('day').toDate() : moment().endOf('day').toDate();
    
    const subscriptions = await Subscription.findAll({
      where: {
        NgayTao: {
          [Op.between]: [start, end]
        }
      },
      include: [
        {
          model: User,
          as: 'NguoiDung',
          attributes: ['MaNguoiDung', 'Email', 'HoTen'],
          required: true
        }
      ],
      order: [['NgayTao', 'DESC']],
      raw: true,
      subQuery: false
    });
    
    return (subscriptions || []).map(s => ({
      id: s.MaDangKy || 0,
      MaNguoiDung: s['NguoiDung.MaNguoiDung'] || 0,
      userEmail: s['NguoiDung.Email'] || 'N/A',
      userName: s['NguoiDung.HoTen'] || 'N/A',
      planName: s.TenGoiDichVu || 'N/A',
      startDate: s.NgayBatDau ? moment(s.NgayBatDau).format('YYYY-MM-DD') : 'N/A',
      endDate: s.NgayKetThuc ? moment(s.NgayKetThuc).format('YYYY-MM-DD') : 'N/A',
      status: s.TrangThai === 'active' ? 'Hoạt động' : 'Đã hết hạn',
      NgayTao: s.NgayTao ? moment(s.NgayTao).format('YYYY-MM-DD HH:mm:ss') : 'N/A'
    }));
  } catch (error) {
    console.error('Error in getSubscriptionsReport:', error);
    return [];
  }
};