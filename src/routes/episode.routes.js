const express = require('express');
const router = express.Router();
const episodeController = require('../controllers/episodeController');
const { protect, authorize } = require('../middlewares/auth.middleware');

// Định tuyến công khai
router.get('/', episodeController.getAllEpisodes);
router.get('/movie/:MaPhim', episodeController.getEpisodesByMovieId); // Phải đặt trước /:id
router.get('/:id', episodeController.getEpisodeById);

// Định tuyến admin
router.use(protect, authorize('admin'));

router.post('/', episodeController.createEpisode);
router.put('/:id', episodeController.updateEpisode);
router.delete('/:id', episodeController.deleteEpisode);
router.patch('/:id/toggle', episodeController.toggleEpisodeStatus);
router.post('/:MaPhim/sync-kkphim1', episodeController.syncEpisodesFromKkphim1);

module.exports = router;
