const paymentService = require('../services/paymentService');
const { sendSuccess, sendError } = require('../utils/response');

exports.createPayment = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { planType, paymentMethod, couponCode } = req.body;
    
    // Get IP and User-Agent for tracking
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');
    
    const payment = await paymentService.createPayment({
      MaNguoiDung,
      planType,
      paymentMethod,
      ipAddress,
      userAgent,
      couponCode
    });
    
    return sendSuccess(res, 'Tạo thanh toán thành công', payment, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.vnpayCallback = async (req, res) => {
  try {
    const result = await paymentService.handleVNPayCallback(req.query);
    
    if (result.success) {
      return res.redirect(`${process.env.FRONTEND_URL}/payment/result?success=1&transactionId=${result.transactionId}`);
    } else {
      return res.redirect(`${process.env.FRONTEND_URL}/payment/result?success=0`);
    }
  } catch (error) {
    return res.redirect(`${process.env.FRONTEND_URL}/payment/result?success=0`);
  }
};

/**
 * Momo Payment Callback
 * POST /api/payments/momo/callback
 */
exports.momoCallback = async (req, res) => {
  try {
    const result = await paymentService.handleMomoCallback(req.body);

    return res.json({
      resultCode: result.success ? 0 : 1,
      message: result.message,
      data: result.paymentId || null
    });
  } catch (error) {
    console.error('Error handling Momo callback:', error);
    return res.status(500).json({
      resultCode: 1,
      message: 'Lỗi xử lý callback: ' + error.message
    });
  }
};

/**
 * ZaloPay Payment Callback
 * POST /api/payments/zalopay/callback
 */
exports.zaloPayCallback = async (req, res) => {
  try {
    const result = await paymentService.handleZaloPayCallback(req.body);

    return res.json({
      return_code: result.success ? 1 : -1,
      return_message: result.message,
      data: result.paymentId || null
    });
  } catch (error) {
    console.error('Error handling ZaloPay callback:', error);
    return res.status(500).json({
      return_code: -1,
      return_message: 'Lỗi xử lý callback: ' + error.message
    });
  }
};

// Verify payment result (used by frontend result page)
exports.verifyPayment = async (req, res) => {
  try {
    const params = req.query;

    let result;
    if (params.vnp_TxnRef) {
      result = await paymentService.handleVNPayCallback(params);
    } else if (params.orderId || params.order_id || params.partnerCode) {
      result = await paymentService.handleMomoCallback(params);
    } else if (params.app_trans_id || params.zp_trans_id) {
      result = await paymentService.handleZaloPayCallback(params);
    } else {
      return sendError(res, 'Thiếu tham số xác minh thanh toán', 400);
    }

    return sendSuccess(res, 'Xác minh thanh toán', result);
  } catch (error) {
    return sendError(res, error.message || 'Xác minh thanh toán thất bại');
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const { page = 1, limit = 20 } = req.query;
    
    const history = await paymentService.getPaymentHistory(
      MaNguoiDung,
      parseInt(page),
      parseInt(limit)
    );
    
    return sendSuccess(res, 'Lấy lịch sử thanh toán thành công', history);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    const payment = await paymentService.getPaymentById(id, MaNguoiDung);
    
    return sendSuccess(res, 'Lấy thông tin thanh toán thành công', payment);
  } catch (error) {
    return sendError(res, error.message);
  }
};
