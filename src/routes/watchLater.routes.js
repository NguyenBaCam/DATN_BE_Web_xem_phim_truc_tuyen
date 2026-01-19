const express = require('express');
const router = express.Router();
const watchLaterController = require('../controllers/watchLaterController');
const { protect } = require('../middlewares/auth.middleware');

router.get('/', protect, watchLaterController.getWatchLater);
router.post('/:MaPhim', protect, watchLaterController.addToWatchLater);
router.delete('/:MaPhim', protect, watchLaterController.removeFromWatchLater);
router.post('/:MaPhim/toggle', protect, watchLaterController.toggleWatchLater);

module.exports = router;
