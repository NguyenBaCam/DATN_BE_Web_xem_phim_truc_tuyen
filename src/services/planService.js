const Plan = require('../models/Plan');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const { Op } = require('sequelize');

class PlanService {
  // Helper: Map Plan DB fields to English API response
  mapPlanToResponse(plan) {
    if (!plan) return null;
    const planData = plan.toJSON ? plan.toJSON() : plan;
    return {
      id: planData.MaGoiDichVu,
      planType: planData.LoaiGoi,
      name: planData.TenGoi,
      description: planData.MoTa,
      price: planData.GiaTien,
      originalPrice: planData.GiaGoc || planData.GiaTien,
      discount: planData.GiamGia || 0,
      duration: planData.ThoiHan,
      features: planData.TinhNang,
      isActive: planData.TrangThaiHoatDong,
      isPopular: planData.PhoBien || false,
      displayOrder: planData.ThuTuHienThi,
      createdAt: planData.NgayTao,
      updatedAt: planData.NgayCapNhat
    };
  }

  // Helper: Map Payment DB fields to English API response
  mapPaymentToResponse(payment) {
    if (!payment) return null;
    const paymentData = payment.toJSON ? payment.toJSON() : payment;
    const user = paymentData.NguoiDung;
    
    return {
      id: paymentData.MaThanhToan,
      transactionId: paymentData.MaGiaoDich,
      userId: paymentData.MaNguoiDung,
      subscriptionId: paymentData.MaDangKy,
      planName: paymentData.TenGoiDichVu,
      planType: paymentData.LoaiGoi,
      amount: parseFloat(paymentData.SoTien || 0),
      currency: paymentData.DonViTien,
      paymentMethod: paymentData.PhuongThucThanhToan,
      status: paymentData.TrangThai,
      paymentDate: paymentData.NgayThanhToan,
      gatewayResponse: paymentData.TraLoiCongThanhToan,
      ipAddress: paymentData.DiaChiIP,
      browserInfo: paymentData.ThongTinTrinh,
      refundAmount: paymentData.SoTienHoanTra,
      refundReason: paymentData.LyDoHoanTra,
      refundDate: paymentData.NgayHoanTra,
      note: paymentData.GhiChu,
      createdAt: paymentData.NgayTao,
      updatedAt: paymentData.NgayCapNhat,
      user: user ? {
        id: user.MaNguoiDung,
        email: user.Email,
        fullName: user.HoTen
      } : null
    };
  }

  // Lấy tất cả gói với bộ lọc và phân trang
  async getAllPlans(filters = {}) {
    const { page = 1, limit = 20, isActive, search } = filters;
    const offset = (page - 1) * limit;
    
    const whereClause = {};
    
    // Lọc theo trạng thái active
    if (isActive !== undefined) {
      whereClause.TrangThaiHoatDong = isActive === 'true' || isActive === true;
    }
    
    // Tìm kiếm theo tên hoặc loại gói
    if (search) {
      whereClause[Op.or] = [
        { TenGoi: { [Op.like]: `%${search}%` } },
        { LoaiGoi: { [Op.like]: `%${search}%` } }
      ];
    }
    
    const { count, rows } = await Plan.findAndCountAll({
      where: whereClause,
      order: [
        ['ThuTuHienThi', 'ASC'],
        ['ThoiHan', 'ASC']
      ],
      limit: parseInt(limit),
      offset
    });
    
    // Tính popularity cho từng gói (số người đang sử dụng)
    const plansWithPopularity = await Promise.all(
      rows.map(async (plan) => {
        const activeUsers = await Subscription.count({
          where: {
            TrangThai: 'active',
            NgayKetThuc: { [Op.gt]: new Date() },
            [Op.or]: [
              { MaGoiDichVu: plan.MaGoiDichVu },
              { LoaiGoi: plan.LoaiGoi }
            ]
          }
        });
        
        return {
          ...this.mapPlanToResponse(plan),
          popularity: activeUsers // Số người đang dùng gói này
        };
      })
    );
    
    return {
      plans: plansWithPopularity,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    };
  }
  
  // Lấy gói theo ID
  async getPlanById(id) {
    const plan = await Plan.findByPk(id);
    
    if (!plan) {
      throw new Error('Không tìm thấy gói');
    }
    
    // Lấy thống kê thanh toán cho gói này
    const paymentStats = await Payment.count({
      where: {
        TenGoiDichVu: plan.TenGoi,
        TrangThai: 'completed'
      }
    });
    
    const totalRevenue = await Payment.sum('SoTien', {
      where: {
        TenGoiDichVu: plan.TenGoi,
        TrangThai: 'completed'
      }
    });
    
    return {
      ...this.mapPlanToResponse(plan),
      statistics: {
        totalPurchases: paymentStats,
        totalRevenue: totalRevenue || 0
      }
    };
  }
  
  // Tạo gói mới
  async createPlan(planData) {
    // Kiểm tra trường bắt buộc
    const { LoaiGoi, TenGoi, ThoiHan, GiaTien } = planData;
    
    if (!LoaiGoi || !TenGoi || !ThoiHan || !GiaTien) {
      throw new Error('Thiếu thông tin bắt buộc');
    }
    
    // Kiểm tra loại gói đã tồn tại
    const existingPlan = await Plan.findOne({ where: { LoaiGoi } });
    if (existingPlan) {
      throw new Error('Loại gói đã tồn tại');
    }
    
    // Xử lý discount: tính giá từ giá gốc và discount
    const discount = planData.GiamGia || planData.discount || 0;
    const originalPrice = planData.GiaGoc || planData.originalPrice || GiaTien;
    const finalPrice = discount > 0 ? originalPrice * (1 - discount / 100) : GiaTien;
    
    const plan = await Plan.create({
      ...planData,
      GiaTien: finalPrice,
      GiaGoc: originalPrice,
      GiamGia: discount,
      PhoBien: planData.PhoBien || planData.isPopular || false
    });
    return this.mapPlanToResponse(plan);
  }
  
  // Cập nhật gói
  async updatePlan(id, planData) {
    const plan = await Plan.findByPk(id);
    
    if (!plan) {
      throw new Error('Không tìm thấy gói');
    }
    
    // Nếu thay đổi LoaiGoi, kiểm tra trùng
    if (planData.LoaiGoi && planData.LoaiGoi !== plan.LoaiGoi) {
      const existingPlan = await Plan.findOne({ 
        where: { 
          LoaiGoi: planData.LoaiGoi,
          MaGoiDichVu: { [Op.ne]: id }
        } 
      });
      
      if (existingPlan) {
        throw new Error('Loại gói đã tồn tại');
      }
    }
    
    // Xử lý discount: tính lại giá nếu có thay đổi
    const discount = planData.GiamGia ?? planData.discount ?? plan.GiamGia ?? 0;
    const originalPrice = planData.GiaGoc ?? planData.originalPrice ?? plan.GiaGoc ?? plan.GiaTien;
    const finalPrice = discount > 0 ? originalPrice * (1 - discount / 100) : (planData.GiaTien || plan.GiaTien);
    
    await plan.update({
      ...planData,
      GiaTien: planData.GiaTien || finalPrice,
      GiaGoc: originalPrice,
      GiamGia: discount,
      PhoBien: planData.PhoBien ?? planData.isPopular ?? plan.PhoBien
    });
    return this.mapPlanToResponse(plan);
  }
  
  // Xóa gói (soft delete bằng cách set isActive = false)
  async deletePlan(id) {
    const plan = await Plan.findByPk(id);
    
    if (!plan) {
      throw new Error('Không tìm thấy gói');
    }
    
    // Kiểm tra gói có subscription active
    const activePayments = await Payment.count({
      where: {
        TenGoiDichVu: plan.TenGoi,
        TrangThai: 'completed'
      }
    });
    
    if (activePayments > 0) {
      // Soft delete: vô hiệu hóa
      await plan.update({ TrangThaiHoatDong: false });
      return { message: 'Gói đã được vô hiệu hóa (có lịch sử thanh toán)', soft: true };
    }
    
    // Hard delete nếu không có thanh toán
    await plan.destroy();
    return { message: 'Gói đã được xóa hoàn toàn', soft: false };
  }
  
  // Lấy lịch sử thanh toán của gói cụ thể
  async getPlanPaymentHistory(planId, filters = {}) {
    const { page = 1, limit = 20, status, dateFrom, dateTo } = filters;
    const offset = (page - 1) * limit;
    
    const plan = await Plan.findByPk(planId);
    if (!plan) {
      throw new Error('Không tìm thấy gói');
    }
    
    const whereClause = {
      TenGoiDichVu: plan.TenGoi
    };
    
    // Lọc theo trạng thái
    if (status) {
      whereClause.TrangThai = status;
    }
    
    // Filter by date range
    if (dateFrom || dateTo) {
      whereClause.NgayThanhToan = {};
      if (dateFrom) {
        whereClause.NgayThanhToan[Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        whereClause.NgayThanhToan[Op.lte] = new Date(dateTo);
      }
    }
    
    const { count, rows } = await Payment.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'NguoiDung',
          attributes: ['MaNguoiDung', 'Email', 'HoTen']
        }
      ],
      order: [['NgayThanhToan', 'DESC']],
      limit: parseInt(limit),
      offset
    });
    
    return {
      payments: rows.map(p => this.mapPaymentToResponse(p)),
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
      planInfo: {
        id: plan.MaGoiDichVu,
        name: plan.TenGoi,
        planType: plan.LoaiGoi,
        price: plan.GiaTien
      }
    };
  }
  
  // Lấy tất cả lịch sử thanh toán (cho tất cả gói)
  async getAllPaymentHistory(filters = {}) {
    const { page = 1, limit = 20, status, dateFrom, dateTo, search } = filters;
    const offset = (page - 1) * limit;
    
    const whereClause = {};
    
    // Lọc theo trạng thái
    if (status) {
      whereClause.TrangThai = status;
    }
    
    // Lọc theo khoảng thời gian
    if (dateFrom || dateTo) {
      whereClause.NgayThanhToan = {};
      if (dateFrom) {
        whereClause.NgayThanhToan[Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        whereClause.NgayThanhToan[Op.lte] = new Date(dateTo);
      }
    }
    
    // Include for search
    const includeClause = [
      {
        model: User,
        as: 'NguoiDung',
        attributes: ['MaNguoiDung', 'Email', 'HoTen'],
        where: search ? {
          [Op.or]: [
            { HoTen: { [Op.like]: `%${search}%` } },
            { Email: { [Op.like]: `%${search}%` } }
          ]
        } : undefined
      }
    ];
    
    const { count, rows } = await Payment.findAndCountAll({
      where: whereClause,
      include: includeClause,
      order: [['NgayThanhToan', 'DESC']],
      limit: parseInt(limit),
      offset
    });
    
    return {
      payments: rows.map(p => this.mapPaymentToResponse(p)),
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    };
  }
  
  // Get plan statistics
  async getPlanStatistics() {
    const plans = await Plan.findAll({
      where: { TrangThaiHoatDong: true },
      order: [['ThuTuHienThi', 'ASC']]
    });
    
    const statistics = await Promise.all(
      plans.map(async (plan) => {
        const totalPurchases = await Payment.count({
          where: {
            TenGoiDichVu: plan.TenGoi,
            TrangThai: 'completed'
          }
        });
        
        const totalRevenue = await Payment.sum('SoTien', {
          where: {
            TenGoiDichVu: plan.TenGoi,
            TrangThai: 'completed'
          }
        }) || 0;
        
        const thisMonthRevenue = await Payment.sum('SoTien', {
          where: {
            TenGoiDichVu: plan.TenGoi,
            TrangThai: 'completed',
            NgayThanhToan: {
              [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        }) || 0;

        // Active users on this plan
        const activeUsers = await Subscription.count({
          where: {
            TrangThai: 'active',
            NgayKetThuc: { [Op.gt]: new Date() },
            [Op.or]: [
              { MaGoiDichVu: plan.MaGoiDichVu },
              { LoaiGoi: plan.LoaiGoi }
            ]
          }
        });

        // Expiring within 7 days
        const expiringSoon = await Subscription.count({
          where: {
            TrangThai: 'active',
            NgayKetThuc: {
              [Op.gt]: new Date(),
              [Op.lte]: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            },
            [Op.or]: [
              { MaGoiDichVu: plan.MaGoiDichVu },
              { LoaiGoi: plan.LoaiGoi }
            ]
          }
        });
        
        return {
          planId: plan.MaGoiDichVu,
          planName: plan.TenGoi,
          planType: plan.LoaiGoi,
          price: plan.GiaTien,
          totalPurchases,
          totalRevenue,
          thisMonthRevenue,
          activeUsers,
          expiringSoon
        };
      })
    );
    
    return statistics;
  }

  // Get active user count for a plan (by plan name/planType)
  async getActiveUserCount(planId) {
    const plan = await Plan.findByPk(planId);
    if (!plan) {
      throw new Error('Không tìm thấy gói');
    }

    const count = await Subscription.count({
      where: {
        TrangThai: 'active',
        NgayKetThuc: { [Op.gt]: new Date() },
        [Op.or]: [
          { MaGoiDichVu: plan.MaGoiDichVu },
          { LoaiGoi: plan.LoaiGoi }
        ]
      }
    });

    return { planId, activeUsers: count };
  }
}

module.exports = new PlanService();
