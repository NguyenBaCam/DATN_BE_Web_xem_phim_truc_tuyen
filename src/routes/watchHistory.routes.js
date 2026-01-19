const express = require('express');
const router = express.Router();
const watchHistoryController = require('../controllers/watchHistoryController');
const { protect } = require('../middlewares/auth.middleware');

router.post('/', protect, watchHistoryController.saveWatchHistory);
router.get('/', protect, watchHistoryController.getWatchHistory);
router.get('/continue-watching', protect, watchHistoryController.getContinueWatching);
router.delete('/:MaPhim', protect, watchHistoryController.deleteWatchHistory);

module.exports = router;
