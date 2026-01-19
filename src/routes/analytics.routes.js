/**
 * Analytics Routes - Ghi lại các sự kiện hoạt động của người dùng
 */
const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { optionalAuth } = require('../middlewares/auth.middleware');

// Ghi lại sự kiện hoạt động
router.post('/events', optionalAuth, analyticsController.logEvents);

// Lấy tổng kết hoạt động
router.get('/summary', optionalAuth, analyticsController.getActivitySummary);

// Lấy thống kê đăng ký
router.get('/subscriptions/stats', analyticsController.getSubscriptionStats);

// Lấy thống kê thanh toán
router.get('/payments/stats', analyticsController.getPaymentStats);

// Lấy độ phổ biến của gói
router.get('/plans/popularity', analyticsController.getPlanPopularity);

module.exports = router;
