const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminPaymentController = require('../controllers/adminPaymentController');
const adminNotificationController = require('../controllers/adminNotificationController');
const subscriptionController = require('../controllers/subscriptionController');
const planController = require('../controllers/planController');
const categoryController = require('../controllers/categoryController');
const episodeController = require('../controllers/episodeController');
const notificationController = require('../controllers/notificationController');
const activityLogController = require('../controllers/activityLogController');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { uploadVideo, uploadEpisodeVideo, handleUploadError } = require('../middlewares/upload.middleware');

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// User Management
router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.put('/users/:id/role', adminController.updateUserRole); // Alias for frontend
router.delete('/users/:id', adminController.deleteUser);
router.patch('/users/:id/toggle-status', adminController.toggleUserStatus);
router.post('/users/:id/ban', adminController.banUser); // Alias for frontend
router.post('/users/:id/unban', adminController.unbanUser); // Alias for frontend

// Movie Management
router.get('/movies', adminController.getMovies);
router.get('/movies/:id', adminController.getMovieDetail);
router.post('/movies', adminController.createMovie);
router.put('/movies/:id', adminController.updateMovie);
router.delete('/movies/:id', adminController.deleteMovie);

// Video Upload
router.post('/movies/upload/video', uploadVideo, handleUploadError, adminController.uploadMovieVideo);
router.post('/episodes/upload/video', uploadEpisodeVideo, handleUploadError, adminController.uploadEpisodeVideo);

// Comment Management
router.get('/comments', adminController.getComments);
router.delete('/comments/:id', adminController.deleteComment);
router.post('/comments/:id/approve', adminController.approveComment);
router.post('/comments/:id/reject', adminController.rejectComment);

// Statistics
router.get('/statistics/dashboard', adminController.getDashboardStats);
router.get('/dashboard/stats', adminController.getDashboardStats); // Alias for compatibility
router.get('/statistics/revenue', adminController.getRevenueStats);
router.get('/statistics/movies', adminController.getMovieStats);
router.get('/reports/revenue', adminController.getRevenueStats); // Alias for frontend
router.get('/reports/movie-views', adminController.getMovieStats); // Alias for frontend

// Export Reports
router.get('/reports/export/revenue', adminController.exportRevenueReport);
router.get('/reports/export/users', adminController.exportUsersReport);
router.get('/reports/export/subscriptions', adminController.exportSubscriptionsReport);

// Subscription Management
router.get('/subscriptions', subscriptionController.getAdminSubscriptions);
router.get('/subscriptions/stats', subscriptionController.getSubscriptionStats);
router.get('/subscriptions/:id', subscriptionController.getSubscriptionDetail);
router.post('/subscriptions/:id/cancel', subscriptionController.cancelAdminSubscription);

// Payment Management
router.get('/payments', adminPaymentController.getAllPayments);
router.get('/payments/stats', adminPaymentController.getPaymentStats);
router.get('/payments/revenue-summary', adminPaymentController.getRevenueSummary);
router.post('/payments/:id/refund', adminPaymentController.refundPayment);

// Plan Management (Admin)
router.get('/plans/stats', planController.getPlanStatistics);
router.get('/plans/payments', planController.getAllPaymentHistory);
router.get('/plans', planController.getAllPlans);
router.get('/plans/:id/payments', planController.getPlanPaymentHistory);
router.get('/plans/:id', planController.getPlanById);
router.post('/plans', planController.createPlan);
router.put('/plans/:id', planController.updatePlan);
router.delete('/plans/:id', planController.deletePlan);
router.patch('/plans/:id/toggle-status', planController.togglePlanStatus);

// Category Management
router.get('/categories', categoryController.getAllCategories);
router.get('/categories/:id', categoryController.getCategoryById);
router.post('/categories', categoryController.createCategory);
router.put('/categories/:id', categoryController.updateCategory);
router.delete('/categories/:id', categoryController.deleteCategory);
router.patch('/categories/:id/toggle', categoryController.toggleCategoryStatus);

// Episode Management
router.get('/episodes', episodeController.getAllEpisodes);
router.get('/episodes/:id', episodeController.getEpisodeById);
router.get('/episodes/movie/:MaPhim', episodeController.getEpisodesByMovieId);
router.post('/episodes', episodeController.createEpisode);
router.put('/episodes/:id', episodeController.updateEpisode);
router.delete('/episodes/:id', episodeController.deleteEpisode);
router.patch('/episodes/:id/toggle', episodeController.toggleEpisodeStatus);
router.post('/episodes/:MaPhim/sync-kkphim1', episodeController.syncEpisodesFromKkphim1);

// Admin Notification Management (Send, edit, delete) - MUST come BEFORE /:id routes
router.post('/notifications/send', adminNotificationController.sendNotification);
router.get('/notifications/stats', adminNotificationController.getNotificationStats);
router.get('/notifications', adminNotificationController.getAdminNotifications);
router.get('/notifications/admin/list', adminNotificationController.getAdminNotifications);
router.get('/notifications/admin/stats', adminNotificationController.getNotificationStats);
router.put('/notifications/admin/:id', adminNotificationController.updateNotification);
router.delete('/notifications/admin/:id', adminNotificationController.deleteNotification);

// Activity Logs
router.get('/activity-logs', activityLogController.getLogs);
router.get('/activity-logs/stats', activityLogController.getStats);
router.delete('/activity-logs/:id', activityLogController.deleteLog);

module.exports = router;