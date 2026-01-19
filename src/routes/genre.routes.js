const express = require('express');
const router = express.Router();
const genreController = require('../controllers/genreController');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

// Định tuyến công khai
router.get('/', genreController.getGenres);
router.get('/:id', genreController.getGenreById);

// Định tuyến admin
router.post('/', protect, authorize('admin'), genreController.createGenre);
router.put('/:id', protect, authorize('admin'), genreController.updateGenre);
router.delete('/:id', protect, authorize('admin'), genreController.deleteGenre);
router.patch('/:id/toggle-active', protect, authorize('admin'), genreController.toggleActive);
router.post('/sync/tmdb', protect, authorize('admin'), genreController.syncFromTMDB);

module.exports = router;
