const paymentService = require('../services/paymentService');
const { sendSuccess, sendError } = require('../utils/response');

// Get payment statistics (admin only)
exports.getPaymentStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const stats = await paymentService.getPaymentStats(start, end);
    
    return sendSuccess(res, 'Lấy thống kê thanh toán thành công', stats);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Get all payments (admin only)
exports.getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, paymentMethod } = req.query;
    
    const result = await paymentService.getAllPayments({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      paymentMethod
    });
    
    return sendSuccess(res, 'Lấy danh sách thanh toán thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

// Refund payment (admin only)
exports.refundPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.user.MaNguoiDung;
    
    if (!reason) {
      return sendError(res, 'Vui lòng cung cấp lý do hoàn tiền', 400);
    }
    
    const payment = await paymentService.refundPayment(id, reason, adminId);
    
    return sendSuccess(res, 'Hoàn tiền thành công', payment);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

// Get revenue summary (admin only)
exports.getRevenueSummary = async (req, res) => {
  try {
    const { Payment } = require('../models');
    const { Op } = require('sequelize');
    const sequelize = require('../config/database');
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    
    const [monthRevenue, yearRevenue, totalRevenue] = await Promise.all([
      Payment.sum('SoTien', {
        where: {
          TrangThai: 'completed',
          NgayThanhToan: { [Op.gte]: startOfMonth }
        }
      }),
      Payment.sum('SoTien', {
        where: {
          TrangThai: 'completed',
          NgayThanhToan: { [Op.gte]: startOfYear }
        }
      }),
      Payment.sum('SoTien', {
        where: { TrangThai: 'completed' }
      })
    ]);
    
    const totalTransactions = await Payment.count({
      where: { TrangThai: 'completed' }
    });
    
    const avgTransactionValue = totalRevenue / totalTransactions || 0;
    
    return sendSuccess(res, 'Lấy tổng quan doanh thu thành công', {
      monthRevenue: monthRevenue || 0,
      yearRevenue: yearRevenue || 0,
      totalRevenue: totalRevenue || 0,
      totalTransactions,
      avgTransactionValue: Math.round(avgTransactionValue)
    });
  } catch (error) {
    return sendError(res, error.message);
  }
};

/**
 * Refund payment (admin only)
 */
exports.refundPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.user?.id;

    const refundedPayment = await paymentService.refundPayment(id, reason, adminId);

    return sendSuccess(res, 'Hoàn tiền thành công', refundedPayment);
  } catch (error) {
    return sendError(res, error.message);
  }
};

/**
 * Cancel payment (admin only)
 */
exports.cancelPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const { Payment } = require('../models');

    const payment = await Payment.findByPk(id);

    if (!payment) {
      return sendError(res, 'Không tìm thấy thanh toán', 404);
    }

    if (payment.TrangThai !== 'pending') {
      return sendError(res, 'Chỉ có thể hủy các thanh toán đang chờ xử lý', 400);
    }

    await payment.update({
      TrangThai: 'cancelled',
      GhiChu: `${payment.GhiChu || ''}\nCancelled: ${reason}`
    });

    // Map to English response
    const response = {
      id: payment.MaThanhToan,
      userId: payment.MaNguoiDung,
      transactionId: payment.MaGiaoDich,
      planName: payment.TenGoiDichVu,
      amount: payment.SoTien,
      status: payment.TrangThai,
      notes: payment.GhiChu
    };

    return sendSuccess(res, 'Hủy thanh toán thành công', response);
  } catch (error) {
    return sendError(res, error.message);
  }
};

/**
 * Get payment by transaction ID
 */
exports.getPaymentByTransactionId = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { Payment } = require('../models');

    const payment = await Payment.findOne({
      where: { MaGiaoDich: transactionId }
    });

    if (!payment) {
      return sendError(res, 'Không tìm thấy thanh toán', 404);
    }

    // Map to English response
    const response = {
      id: payment.MaThanhToan,
      userId: payment.MaNguoiDung,
      subscriptionId: payment.MaDangKy,
      transactionId: payment.MaGiaoDich,
      planName: payment.TenGoiDichVu,
      planType: payment.LoaiGoi,
      amount: payment.SoTien,
      currency: payment.DonViTien,
      paymentMethod: payment.PhuongThucThanhToan,
      status: payment.TrangThai,
      paymentDate: payment.NgayThanhToan,
      notes: payment.GhiChu,
      createdAt: payment.NgayTao
    };

    return sendSuccess(res, 'Lấy thông tin thanh toán thành công', response);
  } catch (error) {
    return sendError(res, error.message);
  }
};

module.exports = exports;
