const express = require('express');
const router = express.Router();

// Import các module route
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const movieRoutes = require('./movie.routes');
const episodeRoutes = require('./episode.routes');
const commentRoutes = require('./comment.routes');
const ratingRoutes = require('./rating.routes');
const subscriptionRoutes = require('./subscription.routes');
const paymentRoutes = require('./payment.routes');
const planRoutes = require('./plan.routes');
const adminRoutes = require('./admin.routes');
const notificationRoutes = require('./notification.routes');
const watchHistoryRoutes = require('./watchHistory.routes');
const watchLaterRoutes = require('./watchLater.routes');
const favoriteRoutes = require('./favorite.routes');
const analyticsRoutes = require('./analytics.routes');
const genreRoutes = require('./genre.routes');

// Định tuyến API
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/movies', movieRoutes);
router.use('/episodes', episodeRoutes);
router.use('/comments', commentRoutes);
router.use('/ratings', ratingRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/plans', planRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/watch-history', watchHistoryRoutes);
router.use('/watch-later', watchLaterRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/genres', genreRoutes);

// Thông tin API
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'VaPhim API v1',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      movies: '/api/v1/movies',
      comments: '/api/v1/comments',
      ratings: '/api/v1/ratings',
      subscriptions: '/api/v1/subscriptions',
      payments: '/api/v1/payments',
      plans: '/api/v1/plans',
      admin: '/api/v1/admin',
      notifications: '/api/v1/notifications',
      watchHistory: '/api/v1/watch-history',
      watchLater: '/api/v1/watch-later',
      favorites: '/api/v1/favorites',
      analytics: '/api/v1/analytics'
    }
  });
});

module.exports = router;
