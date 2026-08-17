const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const authService = require('../services/auth.service');
const env = require('../config/env');

// Refresh token is sent as an httpOnly cookie — not readable by JS,
// which limits XSS-based token theft. Access token goes in the JSON body.
const REFRESH_COOKIE_NAME = 'scamcheck_refresh_token';
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/v1/auth', // only sent to auth endpoints
};

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  return success(res, {
    message: 'Registration successful. Please check your email to verify your account.',
    data: { user },
    statusCode: 201,
  });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const user = await authService.verifyEmail(token);
  return success(res, { message: 'Email verified successfully', data: { user } });
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body, {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);
  return success(res, {
    message: 'Login successful',
    data: { user, accessToken },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const { accessToken, refreshToken, user } = await authService.refreshTokens(rawRefreshToken);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);
  return success(res, { message: 'Token refreshed', data: { accessToken, user } });
});

const logout = asyncHandler(async (req, res) => {
  if (req.user?.userId) {
    await authService.logout(req.user.userId);
  }
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/v1/auth' });
  return success(res, { message: 'Logged out successfully' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  return success(res, {
    message: 'If that email is registered, a password reset link has been sent.',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  return success(res, { message: 'Password reset successfully. Please log in.' });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.userId, req.body);
  return success(res, { message: 'Password changed successfully. Please log in again.' });
});

module.exports = {
  register,
  verifyEmail,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
};