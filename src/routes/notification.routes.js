const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middlewares/auth.middleware');

// Tất cả route thông báo cần đăng nhập
router.use(protect);

// Lấy số lượng chưa đọc
router.get('/unread-count', notificationController.getUnreadCount);

// Lấy tất cả thông báo
router.get('/', notificationController.getNotifications);

// Đánh dấu đã đọc
router.put('/:id/read', notificationController.markAsRead);

// Đánh dấu tất cả đã đọc
router.put('/read-all', notificationController.markAllAsRead);

// Xóa thông báo
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
