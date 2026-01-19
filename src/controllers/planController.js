const { Plan } = require('../models');
const planService = require('../services/planService');
const { sendSuccess, sendError } = require('../utils/response');

// Lấy tất cả gói (admin - bao gồm inactive)
exports.getAllPlans = async (req, res) => {
  try {
    const filters = {
      page: req.query.page,
      limit: req.query.limit,
      TrangThaiHoatDong: req.query.isActive,
      search: req.query.search
    };
    
    const result = await planService.getAllPlans(filters);
    return sendSuccess(res, 'Lấy danh sách gói thành công', result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Lấy gói đang active (public)
exports.getActivePlans = async (req, res) => {
  try {
    const plans = await Plan.findAll({
      where: { TrangThaiHoatDong: true },
      order: [['ThuTuHienThi', 'ASC'], ['MaGoiDichVu', 'ASC']]
    });
    
    // Map to English response
    const mappedPlans = plans.map(plan => {
      const originalPrice = plan.GiaGoc || plan.GiaTien;
      const currentPrice = plan.GiaTien;
      
      // Calculate discount percentage if not stored in database
      let discount = plan.GiamGia || 0;
      if (!discount && originalPrice > currentPrice) {
        discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
      }
      
      return {
        id: plan.MaGoiDichVu,
        planType: plan.LoaiGoi,
        name: plan.TenGoi,
        description: plan.MoTa,
        price: currentPrice,
        originalPrice: originalPrice,
        discount: discount,
        duration: plan.ThoiHan,
        features: plan.TinhNang,
        displayOrder: plan.ThuTuHienThi,
        isPopular: plan.PhoBien
      };
    });
    
    return sendSuccess(res, 'Lấy danh sách gói thành công', mappedPlans);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Lấy gói theo ID
exports.getPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await planService.getPlanById(id);
    return sendSuccess(res, 'Lấy thông tin gói thành công', plan);
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

// Tạo gói mới
exports.createPlan = async (req, res) => {
  try {
    const plan = await planService.createPlan(req.body);
    return sendSuccess(res, 'Tạo gói thành công', plan, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Cập nhật gói
exports.updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await planService.updatePlan(id, req.body);
    return sendSuccess(res, 'Cập nhật gói thành công', plan);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Xóa gói
exports.deletePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await planService.deletePlan(id);
    return sendSuccess(res, result.message, result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Payment history endpoints
exports.getPlanPaymentHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const filters = {
      page: req.query.page,
      limit: req.query.limit,
      status: req.query.status,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };
    
    const result = await planService.getPlanPaymentHistory(id, filters);
    return sendSuccess(res, 'Lấy lịch sử thanh toán thành công', result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.getAllPaymentHistory = async (req, res) => {
  try {
    const filters = {
      page: req.query.page,
      limit: req.query.limit,
      status: req.query.status,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo,
      search: req.query.search
    };
    
    const result = await planService.getAllPaymentHistory(filters);
    return sendSuccess(res, 'Lấy lịch sử thanh toán thành công', result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.getPlanStatistics = async (req, res) => {
  try {
    const statistics = await planService.getPlanStatistics();
    return sendSuccess(res, 'Lấy thống kê gói thành công', statistics);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Get active user count for a plan
exports.getActiveUserCount = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await planService.getActiveUserCount(id);
    return sendSuccess(res, 'Lấy số người dùng đang hoạt động thành công', data);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Toggle plan active status
exports.togglePlanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const plan = await Plan.findByPk(id);
    if (!plan) {
      return sendError(res, 'Không tìm thấy gói', 404);
    }
    
    await plan.update({ TrangThaiHoatDong: !plan.TrangThaiHoatDong });
    
    return sendSuccess(res, `${plan.TrangThaiHoatDong ? 'Kích hoạt' : 'Tắt'} gói thành công`, plan);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Get active user count for a plan
exports.getActiveUserCount = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await planService.getActiveUserCount(id);
    return sendSuccess(res, 'Lấy số người dùng đang hoạt động thành công', result);
  } catch (error) {
    const status = error.message.includes('Không tìm thấy') ? 404 : 400;
    return sendError(res, error.message, status);
  }
};
