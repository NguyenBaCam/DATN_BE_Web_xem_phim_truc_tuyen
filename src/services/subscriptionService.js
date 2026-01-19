const { Subscription, User, Plan } = require('../models');
const moment = require('moment');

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

const PLANS = {
  '1_month': {
    id: 1,
    name: '1 Tháng',
    duration: 1,
    price: 70000,
    originalPrice: 80000,
    discount: 12,
    description: 'Xem phim chất lượng HD, không giới hạn',
    features: ['Chất lượng HD', 'Xem không giới hạn', 'Không quảng cáo'],
    isPopular: false
  },
  '3_months': {
    id: 2,
    name: '3 Tháng',
    duration: 3,
    price: 180000,
    originalPrice: 210000,
    discount: 15,
    description: 'Tiết kiệm 14% - Xem phim chất lượng Full HD, không giới hạn',
    features: ['Chất lượng Full HD', 'Xem không giới hạn', 'Không quảng cáo', 'Ưu tiên hỗ trợ'],
    isPopular: true
  },
  '6_months': {
    id: 3,
    name: '6 Tháng',
    duration: 6,
    price: 300000,
    originalPrice: 420000,
    discount: 29,
    description: 'Tiết kiệm 29% - Xem phim chất lượng 4K, không giới hạn',
    features: ['Chất lượng 4K', 'Xem không giới hạn', 'Không quảng cáo', 'Ưu tiên hỗ trợ', 'Tải xuống offline'],
    isPopular: false
  }
};

exports.getPlans = async () => {
  try {
    // Try to fetch plans from database
    const dbPlans = await Plan.findAll({
      where: { TrangThaiHoatDong: true },
      order: [['ThuTuHienThi', 'ASC'], ['ThoiHan', 'ASC']]
    });

    if (dbPlans && dbPlans.length > 0) {
      // Convert Sequelize instances to plain objects with English field names
      return dbPlans.map(plan => ({
        id: plan.MaGoiDichVu,
        planType: plan.LoaiGoi,
        name: plan.TenGoi,
        duration: parseInt(plan.ThoiHan),
        price: parseFloat(plan.GiaTien),
        description: plan.MoTa,
        features: Array.isArray(plan.TinhNang) ? plan.TinhNang : [],
        isActive: plan.TrangThaiHoatDong,
        displayOrder: plan.ThuTuHienThi
      }));
    }

    // Fallback to hardcoded PLANS if database is empty
    return Object.entries(PLANS).map(([key, value]) => ({
      planType: key,
      ...value
    }));
  } catch (error) {
    console.error('Error fetching plans from database:', error);
    // Fallback to hardcoded PLANS if database query fails
    return Object.entries(PLANS).map(([key, value]) => ({
      planType: key,
      ...value
    }));
  }
};

exports.getCurrentSubscription = async (MaNguoiDung) => {
  const subscription = await Subscription.findOne({
    where: {
      MaNguoiDung: MaNguoiDung,
      TrangThai: 'active',
      NgayKetThuc: { [require('sequelize').Op.gt]: new Date() }
    },
    include: [
      {
        model: Plan,
        as: 'GoiDichVu',
        attributes: ['MaGoiDichVu', 'TenGoi', 'GiaTien', 'LoaiGoi']
      }
    ],
    order: [['NgayKetThuc', 'DESC']]
  });
  
  return mapSubscription(subscription);
};

exports.getSubscriptionHistory = async (MaNguoiDung, page, limit) => {
  const offset = (page - 1) * limit;
  
  const { rows, count } = await Subscription.findAndCountAll({
    where: { MaNguoiDung: MaNguoiDung },
    include: [
      {
        model: Plan,
        as: 'GoiDichVu',
        attributes: ['MaGoiDichVu', 'TenGoi', 'GiaTien', 'LoaiGoi']
      }
    ],
    order: [['NgayTao', 'DESC']],
    limit,
    offset
  });
  
  return {
    subscriptions: rows.map(s => mapSubscription(s)),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.createSubscription = async (MaNguoiDung, planType, MaThanhToan) => {
  const plan = PLANS[planType];
  if (!plan) {
    throw new Error('Gói không hợp lệ');
  }
  
  const user = await User.findByPk(MaNguoiDung);
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  const startDate = new Date();
  const endDate = moment(startDate).add(plan.duration, 'months').toDate();
  
  const subscription = await Subscription.create({
    MaNguoiDung: MaNguoiDung,
    LoaiGoi: planType,
    GiaTien: plan.price,
    NgayBatDau: startDate,
    NgayKetThuc: endDate,
    TrangThai: 'active'
  });

  // Link payment to subscription
  if (MaThanhToan) {
    const Payment = require('../models').Payment;
    await Payment.update(
      { MaDangKy: subscription.MaDangKy },
      { where: { MaThanhToan: MaThanhToan } }
    );
  }
  
  // Update user subscription status
  await user.update({
    TrangThaiDangKy: 'premium',
    NgayKetThucDangKy: endDate,
    MaGoiDichVu: plan.id,
    NgayBatDauDangKy: startDate
  });
  
  return subscription;
};

// Create or extend subscription (for returning customers)
exports.createOrExtendSubscription = async (MaNguoiDung, planType, MaThanhToan) => {
  const plan = PLANS[planType];
  if (!plan) {
    throw new Error('Gói không hợp lệ');
  }
  
  const user = await User.findByPk(MaNguoiDung);
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  // Check if user has active subscription
  const currentSub = await this.getCurrentSubscription(MaNguoiDung);
  
  let startDate, endDate;
  
  if (currentSub && currentSub.NgayKetThuc > new Date()) {
    // Extend from current end date
    startDate = currentSub.NgayKetThuc;
    endDate = moment(startDate).add(plan.duration, 'months').toDate();
    
    // Deactivate old subscription
    await currentSub.update({ TrangThai: 'expired' });
  } else {
    // New subscription from now
    startDate = new Date();
    endDate = moment(startDate).add(plan.duration, 'months').toDate();
  }
  
  const subscription = await Subscription.create({
    MaNguoiDung: MaNguoiDung,
    LoaiGoi: planType,
    GiaTien: plan.price,
    NgayBatDau: startDate,
    NgayKetThuc: endDate,
    TrangThai: 'active'
  });

  // Link payment to subscription
  if (MaThanhToan) {
    const Payment = require('../models').Payment;
    await Payment.update(
      { MaDangKy: subscription.MaDangKy },
      { where: { MaThanhToan: MaThanhToan } }
    );
  }
  
  // Update user subscription status
  await user.update({
    TrangThaiDangKy: 'premium',
    NgayKetThucDangKy: endDate,
    MaGoiDichVu: plan.id,
    NgayBatDauDangKy: startDate
  });
  
  return subscription;
};

exports.cancelSubscription = async (MaNguoiDung) => {
  const subscription = await this.getCurrentSubscription(MaNguoiDung);
  
  if (!subscription) {
    throw new Error('Không có gói đang hoạt động');
  }
  
  await subscription.update({
    TrangThai: 'cancelled',
    TuDongGiaHan: false
  });
  
  const user = await User.findByPk(MaNguoiDung);
  await user.update({
    TrangThaiDangKy: 'free'
  });
};

// Admin functions
exports.getAdminSubscriptions = async (options) => {
  const { status, planType, page, limit, search } = options;
  const where = {};
  const Op = require('sequelize').Op;
  const logger = require('../utils/logger');
  
  logger.debug('Fetching subscriptions from database with filters:', { status, planType, search });
  
  // Filter by status
  if (status === 'active') {
    where.TrangThai = 'active';
    where.NgayKetThuc = { [Op.gt]: new Date() };
  } else if (status === 'expired') {
    where.TrangThai = 'expired';
  } else if (status === 'expiring-soon') {
    where.TrangThai = 'active';
    const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    where.NgayKetThuc = { [Op.lte]: sevenDaysFromNow };
  }
  
  // Filter by plan type
  if (planType) {
    where.LoaiGoi = planType;
  }
  
  const offset = (page - 1) * limit;
  
  const Payment = require('../models').Payment;
  
  const { rows, count } = await Subscription.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'NguoiDung',
        attributes: ['MaNguoiDung', 'Email', 'HoTen', 'SoDienThoai'],
        required: true,
        where: search ? {
          [Op.or]: [
            { HoTen: { [Op.like]: `%${search}%` } },
            { Email: { [Op.like]: `%${search}%` } },
            { SoDienThoai: { [Op.like]: `%${search}%` } }
          ]
        } : undefined
      },
      {
        model: Plan,
        as: 'GoiDichVu',
        attributes: ['MaGoiDichVu', 'TenGoi', 'GiaTien', 'LoaiGoi'],
        required: false
      },
      {
        model: Payment,
        as: 'ThanhToan',
        attributes: ['MaThanhToan', 'SoTien', 'PhuongThucThanhToan', 'TrangThai', 'NgayThanhToan'],
        where: { TrangThai: 'completed' },
        required: false,
        separate: true
      }
    ],
    order: [['NgayTao', 'DESC']],
    limit,
    offset,
    distinct: true
  });
  
  logger.debug(`Found ${count} subscriptions in database`);
  logger.debug('Subscription IDs:', rows.map(s => s.MaDangKy));
  
  return {
    subscriptions: rows.map(sub => {
      const data = sub.toJSON ? sub.toJSON() : sub;
      const payment = Array.isArray(data.ThanhToan) && data.ThanhToan.length > 0 ? data.ThanhToan[0] : null;
      const amount = parseFloat(payment?.SoTien) || parseFloat(data.GiaTien) || parseFloat(data.GoiDichVu?.GiaTien) || 0;
      
      return {
        id: data.MaDangKy,
        MaNguoiDung: data.MaNguoiDung,
        userName: data.NguoiDung?.HoTen || data.NguoiDung?.Email,
        email: data.NguoiDung?.Email,
        phone: data.NguoiDung?.SoDienThoai || '-',
        plan: data.TenGoiDichVu || data.GoiDichVu?.TenGoi || data.LoaiGoi,
        planType: data.LoaiGoi,
        amount: amount,
        paymentMethod: payment?.PhuongThucThanhToan || '-',
        paymentStatus: payment?.TrangThai || 'pending',
        startDate: data.NgayBatDau,
        expiryDate: data.NgayKetThuc,
        status: data.TrangThai,
        autoRenew: data.TuDongGiaHan || false
      };
    }),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getSubscriptionStats = async () => {
  const Op = require('sequelize').Op;
  const sequelize = require('../config/database');
  
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  // Total revenue - SUM ALL payments (no status filter)
  const [[totalRevenueRow]] = await sequelize.query(`
    SELECT COALESCE(SUM(SoTien), 0) as totalRevenue
    FROM THANHTOAN
  `);
  
  console.log('🔍 [Debug] All payments check:', await sequelize.query(`SELECT COUNT(*) as count, SUM(SoTien) as total, GROUP_CONCAT(DISTINCT TrangThai) as statuses FROM THANHTOAN`, { type: sequelize.QueryTypes.SELECT }));
  
  // Monthly revenue - SUM payments in current month (no status filter)
  const [[monthlyRevenueRow]] = await sequelize.query(`
    SELECT COALESCE(SUM(SoTien), 0) as monthlyRevenue
    FROM THANHTOAN
    WHERE NgayThanhToan >= ?
  `, {
    replacements: [startOfMonth.toISOString().slice(0, 19).replace('T', ' ')]
  });
  
  // Active subscriptions - using raw SQL
  const [[activeRow]] = await sequelize.query(`
    SELECT COUNT(*) as activeSubscriptions
    FROM DANGKYGOI
    WHERE TrangThai = 'active'
      AND NgayKetThuc > NOW()
  `);
  
  // Expiring soon - using raw SQL
  const [[expiringRow]] = await sequelize.query(`
    SELECT COUNT(*) as expiringSoon
    FROM DANGKYGOI
    WHERE TrangThai = 'active'
      AND NgayKetThuc > NOW()
      AND NgayKetThuc <= ?
  `, {
    replacements: [sevenDaysFromNow.toISOString().slice(0, 19).replace('T', ' ')]
  });
  
  const stats = {
    totalRevenue: parseFloat(totalRevenueRow.totalRevenue) || 0,
    monthlyRevenue: parseFloat(monthlyRevenueRow.monthlyRevenue) || 0,
    activeSubscriptions: parseInt(activeRow.activeSubscriptions) || 0,
    expiringSoon: parseInt(expiringRow.expiringSoon) || 0
  };
  
  console.log('📊 [Stats] Raw query results:');
  console.log('  - Total revenue row:', totalRevenueRow);
  console.log('  - Monthly revenue row:', monthlyRevenueRow);
  console.log('  - Active subscriptions:', activeRow);
  console.log('  - Expiring soon:', expiringRow);
  console.log('📊 [Stats] Final calculated stats:', stats);
  
  return stats;
};

exports.getSubscriptionDetail = async (subscriptionId) => {
  const subscription = await Subscription.findByPk(subscriptionId, {
    include: [
      {
        model: User,
        as: 'NguoiDung',
        attributes: ['MaNguoiDung', 'Email', 'HoTen', 'SoDienThoai', 'AnhDaiDien', 'NgayTao']
      },
      {
        model: Plan,
        as: 'GoiDichVu',
        attributes: ['MaGoiDichVu', 'TenGoi', 'GiaTien', 'LoaiGoi', 'MoTa']
      }
    ]
  });
  
  if (!subscription) {
    return null;
  }
  
  return {
    id: subscription.MaDangKy,
    MaNguoiDung: subscription.MaNguoiDung,
    user: subscription.NguoiDung,
    planName: subscription.TenGoiDichVu,
    planType: subscription.LoaiGoi,
    price: subscription.GiaTien,
    startDate: subscription.NgayBatDau,
    endDate: subscription.NgayKetThuc,
    TrangThaiHoatDong: subscription.TrangThai === 'active',
    autoRenew: subscription.TuDongGiaHan,
    NgayTao: subscription.NgayTao,
    status: subscription.TrangThai === 'active' && subscription.NgayKetThuc > new Date() ? 'active' : 'expired'
  };
};

exports.adminCancelSubscription = async (MaDangKy) => {
  const subscription = await Subscription.findByPk(MaDangKy);
  
  if (!subscription) {
    throw new Error('Không tìm thấy đăng ký');
  }
  
  await subscription.update({
    TrangThai: 'cancelled',
    TuDongGiaHan: false
  });
  
  const user = await User.findByPk(subscription.MaNguoiDung);
  if (user) {
    await user.update({
      TrangThaiDangKy: 'free'
    });
  }
  
  return subscription;
};