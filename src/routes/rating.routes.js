const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { protect } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');
const ratingSchema = require('../validators/rating.validator');

// Routes cụ thể phải đặt TRƯỚC routes chung để tránh conflict
router.get('/movie/:MaPhim/average', ratingController.getAverageRating);
router.get('/movie/:MaPhim', ratingController.getRatings);
router.get('/:MaPhim/user', protect, ratingController.getUserRating);
router.get('/:MaPhim', ratingController.getRatings);
router.post('/:MaPhim', protect, validate(ratingSchema.createOrUpdate), ratingController.createOrUpdateRating);
router.put('/:MaPhim', protect, validate(ratingSchema.createOrUpdate), ratingController.createOrUpdateRating);
router.delete('/:MaPhim', protect, ratingController.deleteRating);

module.exports = router;