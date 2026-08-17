const crypto = require('crypto');
const User = require('../models/User');
const { hashPassword, verifyPassword } = require('../security/passwordPolicy');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require('../security/jwt');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./email.service');
const SecurityEvent = require('../models/SecurityEvent');
const {
  ValidationError,
  AuthenticationError,
  NotFoundError,
  DuplicateError,
} = require('../utils/AppError');
const env = require('../config/env');
const logger = require('../utils/logger');

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const TOKEN_EXPIRY_MS = 60 * 60 * 1000;

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function sanitizeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    emailVerified: user.emailVerified,
    reputationScore: user.reputationScore,
    createdAt: user.createdAt,
  };
}

async function register({ fullName, username, email, phone, password }) {
  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    throw new DuplicateError(
      existing.email === email ? 'Email is already registered' : 'Username is already taken'
    );
  }

  const passwordHash = await hashPassword(password);
  const emailVerificationToken = generateToken();

  const user = await User.create({
    fullName,
    username,
    email,
    phone,
    passwordHash,
    emailVerificationToken: hashToken(emailVerificationToken),
    emailVerificationExpires: new Date(Date.now() + TOKEN_EXPIRY_MS),
  });

  const verificationUrl = `${env.clientUrl}/verify-email?token=${emailVerificationToken}`;
  await sendVerificationEmail(user, verificationUrl);

  return sanitizeUser(user);
}

async function verifyEmail(rawToken) {
  const tokenHash = hashToken(rawToken);
  const user = await User.findOne({
    emailVerificationToken: tokenHash,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) {
    throw new ValidationError('Verification link is invalid or has expired');
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return sanitizeUser(user);
}

async function login({ identifier, password }, requestMeta = {}) {
  const user = await User.findOne({
    $or: [{ email: identifier.toLowerCase() }, { username: identifier.toLowerCase() }],
  }).select('+passwordHash +refreshTokenHash');

  if (!user) {
    await SecurityEvent.create({
      type: 'failed_login',
      ip: requestMeta.ip,
      userAgent: requestMeta.userAgent,
      severity: 'low',
      details: `Login attempt for unknown identifier: ${identifier}`,
    });
    throw new AuthenticationError('Invalid credentials');
  }

  if (user.lockoutUntil && user.lockoutUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockoutUntil - Date.now()) / 60000);
    throw new AuthenticationError(
      `Account temporarily locked due to failed login attempts. Try again in ${minutesLeft} minute(s).`
    );
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);

  if (!passwordValid) {
    user.failedLoginCount += 1;

    await SecurityEvent.create({
      type: 'failed_login',
      userId: user._id,
      ip: requestMeta.ip,
      userAgent: requestMeta.userAgent,
      severity: 'low',
      details: `Failed login attempt ${user.failedLoginCount}/${MAX_FAILED_ATTEMPTS}`,
    });

    if (user.failedLoginCount >= MAX_FAILED_ATTEMPTS) {
      user.lockoutUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
      user.failedLoginCount = 0;

      await SecurityEvent.create({
        type: 'account_lockout',
        userId: user._id,
        ip: requestMeta.ip,
        userAgent: requestMeta.userAgent,
        severity: 'medium',
        details: `Account locked for ${LOCKOUT_DURATION_MS / 60000} minutes after repeated failed logins`,
      });

      logger.warn(`Account locked due to repeated failed logins: ${user.email}`);
    }
    await user.save();
    throw new AuthenticationError('Invalid credentials');
  }

  if (user.status !== 'active') {
    throw new AuthenticationError('This account is not active. Contact support.');
  }

  user.failedLoginCount = 0;
  user.lockoutUntil = null;
  user.lastLoginAt = new Date();

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return { user: sanitizeUser(user), accessToken, refreshToken };
}

async function refreshTokens(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new AuthenticationError('Refresh token missing');
  }

  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  const user = await User.findById(payload.userId).select('+refreshTokenHash');
  if (!user || user.refreshTokenHash !== hashToken(rawRefreshToken)) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(newRefreshToken);
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken, user: sanitizeUser(user) };
}

async function logout(userId) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
}

async function forgotPassword(email) {
  const user = await User.findOne({ email });
  if (!user) return;

  const resetToken = generateToken();
  user.passwordResetToken = hashToken(resetToken);
  user.passwordResetExpires = new Date(Date.now() + TOKEN_EXPIRY_MS);
  await user.save();

  const resetUrl = `${env.clientUrl}/reset-password?token=${resetToken}`;
  await sendPasswordResetEmail(user, resetUrl);
}

async function resetPassword({ token, password }) {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new ValidationError('Reset link is invalid or has expired');
  }

  user.passwordHash = await hashPassword(password);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = null;
  await user.save();
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new NotFoundError('User not found');

  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) throw new ValidationError('Current password is incorrect');

  user.passwordHash = await hashPassword(newPassword);
  user.refreshTokenHash = null;
  await user.save();
}

module.exports = {
  register,
  verifyEmail,
  login,
  refreshTokens,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  sanitizeUser,
};