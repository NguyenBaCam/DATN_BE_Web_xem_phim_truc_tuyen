const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');
const planController = require('../controllers/planController');
const { protect } = require('../middlewares/auth.middleware');

// Định tuyến công khai
router.get('/plans', planController.getActivePlans);

// Định tuyến người dùng (yêu cầu đăng nhập)
router.get('/current', protect, subscriptionController.getCurrentSubscription);
router.get('/history', protect, subscriptionController.getSubscriptionHistory);
router.post('/subscribe', protect, subscriptionController.subscribe);
router.delete('/cancel', protect, subscriptionController.cancelSubscription);

module.exports = router;