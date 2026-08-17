const logger = require('../utils/logger');

/**
 * Email sending abstraction. For local dev (no SMTP configured), we log
 * the email content — including the verification/reset link — straight
 * to the console instead of blocking development on real email setup.
 * Swap the body of these functions for real Nodemailer calls once
 * EMAIL_HOST/EMAIL_USER/EMAIL_PASSWORD are set.
 */
async function sendVerificationEmail(user, verificationUrl) {
  logger.info(`[EMAIL - VERIFY] To: ${user.email} | Link: ${verificationUrl}`);
}

async function sendPasswordResetEmail(user, resetUrl) {
  logger.info(`[EMAIL - RESET] To: ${user.email} | Link: ${resetUrl}`);
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };