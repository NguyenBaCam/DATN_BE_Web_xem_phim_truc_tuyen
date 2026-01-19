const subscriptionService = require('../services/subscriptionService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getPlans = async (req, res) => {
  try {
    const plans = await subscriptionService.getPlans();
    
    return sendSuccess(res, 'Lấy danh sách gói thành công', plans);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getCurrentSubscription = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    
    const subscription = await subscriptionService.getCurrentSubscription(MaNguoiDung);
    
    return sendSuccess(res, 'Lấy thông tin gói thành công', subscription);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getSubscriptionHistory = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const history = await subscriptionService.getSubscriptionHistory(
      MaNguoiDung, 
      parseInt(page), 
      parseInt(limit)
    );
    
    return sendSuccess(res, 'Lấy lịch sử gói thành công', history);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.subscribe = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { planType, paymentId } = req.body;
    
    const subscription = await subscriptionService.createSubscription(MaNguoiDung, planType, paymentId);
    
    return sendSuccess(res, 'Đăng ký gói thành công', subscription, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await subscriptionService.cancelSubscription(MaNguoiDung);
    
    return sendSuccess(res, 'Hủy gói thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Admin endpoints
exports.getAdminSubscriptions = async (req, res) => {
  try {
    const { status, planType, page = 1, limit = 10, search } = req.query;
    const result = await subscriptionService.getAdminSubscriptions({
      status,
      planType,
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });
    
    return sendSuccess(res, 'Lấy danh sách đăng ký thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getSubscriptionStats = async (req, res) => {
  try {
    console.log('🔍 [Controller] getSubscriptionStats called');
    const stats = await subscriptionService.getSubscriptionStats();
    console.log('✅ [Controller] Stats received from service:', stats);
    
    return sendSuccess(res, 'Lấy thống kê thành công', stats);
  } catch (error) {
    console.error('❌ [Controller] Error getting stats:', error);
    return sendError(res, error.message);
  }
};

exports.getSubscriptionDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const detail = await subscriptionService.getSubscriptionDetail(id);
    
    if (!detail) {
      return sendError(res, 'Không tìm thấy đăng ký', 404);
    }
    
    return sendSuccess(res, 'Lấy chi tiết thành công', detail);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.cancelAdminSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await subscriptionService.adminCancelSubscription(id);
    
    return sendSuccess(res, 'Hủy đăng ký thành công', subscription);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};
