const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const adminPaymentController = require('../controllers/adminPaymentController');
const { protect, authorize } = require('../middlewares/auth.middleware');

/**
 * Payment Routes
 * Base path: /api/payments
 */

// ============= ROUTE NGƯỜI DÙNG =============

// Tạo thanh toán (VNPay, Momo, ZaloPay)
router.post('/create', protect, paymentController.createPayment);

// Xác minh kết quả thanh toán (FE poll/redirect)
router.get('/verify', paymentController.verifyPayment);

// Lấy lịch sử thanh toán
router.get('/history', protect, paymentController.getPaymentHistory);

// Lấy chi tiết thanh toán
router.get('/:id', protect, paymentController.getPaymentById);

// ============= CALLBACK CỔNG THANH TOÁN =============

// Callback VNPay (GET)
router.get('/vnpay/callback', paymentController.vnpayCallback);

// Callback Momo (POST)
router.post('/momo/callback', paymentController.momoCallback);

// Callback ZaloPay (POST)
router.post('/zalopay/callback', paymentController.zaloPayCallback);

// ============= ROUTE ADMIN =============

// Lấy tất cả thanh toán (có bộ lọc)
router.get('/admin/list', protect, authorize('admin'), adminPaymentController.getAllPayments);

// Lấy thống kê thanh toán
router.get('/admin/stats/overview', protect, authorize('admin'), adminPaymentController.getPaymentStats);

// Hoàn tiền
router.post('/admin/:id/refund', protect, authorize('admin'), adminPaymentController.refundPayment);

// Hủy thanh toán
router.post('/admin/:id/cancel', protect, authorize('admin'), adminPaymentController.cancelPayment);

module.exports = router;