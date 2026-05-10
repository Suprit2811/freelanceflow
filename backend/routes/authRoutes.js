const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  refreshToken,
  changePassword,
  deactivateAccount,
} = require('../controllers/authController');
const { isAuth } = require('../middleware/auth');
const {
  registerValidator,
  loginValidator,
  changePasswordValidator,
} = require('../validators/auth');

// Rate limiter for auth routes: 10 attempts per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes
router.post('/register', authLimiter, registerValidator, register);
router.post('/login', authLimiter, loginValidator, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);

// Protected routes
router.get('/me', isAuth, getMe);
router.put('/change-password', isAuth, changePasswordValidator, changePassword);
router.post('/deactivate', isAuth, deactivateAccount);

module.exports = router;
