const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middlewares/auth.middleware');

// Tất cả route cần đăng nhập
router.use(protect);

// Định tuyến hồ sơ
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.put('/change-password', userController.changePassword);

// Định tuyến lịch sử xem
router.get('/watch-history', userController.getWatchHistory);

// Định tuyến yêu thích
router.get('/favorites', userController.getFavorites);
router.post('/favorites/:MaPhim/toggle', userController.toggleFavorite);
router.get('/favorites/:MaPhim/check', userController.checkFavorite);
router.post('/favorites/:MaPhim', userController.addFavorite); // Cũ
router.delete('/favorites/:MaPhim', userController.removeFavorite); // Cũ

// Định tuyến xem sau
router.get('/watch-later', userController.getWatchLater);
router.post('/watch-later/:MaPhim/toggle', userController.toggleWatchLater);
router.get('/watch-later/:MaPhim/check', userController.checkWatchLater);
router.post('/watch-later/:MaPhim', userController.addWatchLater); // Cũ
router.delete('/watch-later/:MaPhim', userController.removeWatchLater); // Cũ

module.exports = router;