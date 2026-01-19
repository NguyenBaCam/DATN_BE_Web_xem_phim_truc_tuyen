const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { protect } = require('../middlewares/auth.middleware');

router.get('/', protect, favoriteController.getFavorites);
router.post('/:MaPhim', protect, favoriteController.addToFavorites);
router.delete('/:MaPhim', protect, favoriteController.removeFromFavorites);
router.post('/:MaPhim/toggle', protect, favoriteController.toggleFavorite);

module.exports = router;
