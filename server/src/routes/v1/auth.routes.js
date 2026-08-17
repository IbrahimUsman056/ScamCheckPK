const express = require('express');
const controller = require('../../controllers/auth.controller');
const validate = require('../../middleware/validate');
const requireAuth = require('../../middleware/auth');
const verifyCaptcha = require('../../middleware/verifyCaptcha');
const { createRateLimiter } = require('../../middleware/rateLimit');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require('../../validators/auth.validator');

const router = express.Router();

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please try again later.',
});
const registerLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many registration attempts. Please try again later.',
});
const forgotPasswordLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many password reset requests. Please try again later.',
});

router.post('/register', registerLimiter, verifyCaptcha, validate(registerSchema), controller.register);
router.post('/verify-email', controller.verifyEmail);
router.post('/login', loginLimiter, verifyCaptcha, validate(loginSchema), controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', requireAuth, controller.logout);
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  controller.forgotPassword
);
router.post('/reset-password', validate(resetPasswordSchema), controller.resetPassword);
router.post(
  '/change-password',
  requireAuth,
  validate(changePasswordSchema),
  controller.changePassword
);

module.exports = router;