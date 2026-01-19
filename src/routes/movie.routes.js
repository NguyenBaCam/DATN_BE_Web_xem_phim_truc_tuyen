const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { protect } = require('../middlewares/auth.middleware');

// Định tuyến công khai
router.get('/', movieController.getMovies);
router.get('/trending', movieController.getTrending);
router.get('/popular', movieController.getPopular);
router.get('/latest', movieController.getLatest);
router.get('/search', movieController.search);

// Định tuyến database
router.get('/database/latest', movieController.getLatestDatabaseMovies);

// Tìm TMDB (phải trước /:id tránh xung đột)
router.get('/tmdb/:tmdbId', movieController.getMovieByTmdbId);

// Định tuyến gợi ý
router.get('/recommendations/for-you', protect, movieController.getRecommendations);
router.get('/recommendations/trending-month', movieController.getTrendingThisMonth);
router.get('/recommendations/top-rated', movieController.getTopRated);
router.get('/recommendations/recently-added', movieController.getRecentlyAdded);
router.get('/recommendations/popular-week', movieController.getPopularThisWeek);

// Định tuyến lịch sử xem (yêu cầu đăng nhập)
router.get('/history/continue-watching', protect, movieController.getContinueWatching);
router.get('/history/my-history', protect, movieController.getWatchHistory);
router.post('/history/:MaPhim/progress', protect, movieController.saveWatchProgress);
router.put('/history/:MaPhim/completed', protect, movieController.markAsCompleted);
router.delete('/history/:MaPhim', protect, movieController.deleteWatchHistory);

// Định tuyến chi tiết phim
router.get('/:id', movieController.getMovieById);
router.get('/:id/episodes', movieController.getEpisodes);
router.get('/:id/similar', movieController.getSimilar);
router.get('/:id/comments', movieController.getMovieComments);

// Định tuyến bình luận (tương thích FE: /movies/:MaPhim/comments)
const commentController = require('../controllers/commentController');
const { commentLimiter } = require('../middlewares/rateLimit.middleware');
const { validate } = require('../middlewares/validation.middleware');
const commentSchema = require('../validators/comment.validator');

router.post('/:MaPhim/comments', commentLimiter, protect, validate(commentSchema.create), commentController.createComment);

router.post('/:id/view', protect, movieController.updateView);

module.exports = router;