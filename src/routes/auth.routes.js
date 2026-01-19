const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/auth.middleware');
const { authLimiter } = require('../middlewares/rateLimit.middleware');
const { validate } = require('../middlewares/validation.middleware');
const authSchema = require('../validators/auth.validator');

router.post('/register', validate(authSchema.register), authController.register);
router.post('/login', authLimiter, validate(authSchema.login), authController.login);
router.post('/admin/login', authLimiter, validate(authSchema.login), authController.adminLogin);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getCurrentUser);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', authLimiter, validate(authSchema.forgotPassword), authController.forgotPassword);
router.post('/reset-password', validate(authSchema.resetPassword), authController.resetPassword);
router.post('/verify-email', validate(authSchema.verifyEmail), authController.verifyEmail);

// OTP login (demo)
router.post('/request-otp', authLimiter, validate(authSchema.requestOtp), authController.requestOtp);
router.post('/login-otp', validate(authSchema.loginOtp), authController.loginOtp);

module.exports = router;

