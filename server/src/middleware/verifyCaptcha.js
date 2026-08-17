const env = require('../config/env');
const logger = require('../utils/logger');
const { ValidationError } = require('../utils/AppError');

/**
 * Verifies an hCaptcha token server-side before allowing the request to
 * proceed. Frontend sends the token it got from the hCaptcha widget as
 * `captchaToken` in the request body; we verify it against hCaptcha's API
 * using our secret key (never exposed to the client).
 *
 * If HCAPTCHA_SECRET_KEY isn't configured (e.g. local dev before you've
 * set up an account), this middleware skips verification entirely rather
 * than blocking all registration/login — logged as a warning so it's not
 * silently forgotten.
 */
async function verifyCaptcha(req, res, next) {
  if (!env.hcaptcha.secretKey) {
    logger.warn('HCAPTCHA_SECRET_KEY not set — skipping CAPTCHA verification. Do not ship this to production.');
    return next();
  }

  const { captchaToken } = req.body;
  if (!captchaToken) {
    return next(new ValidationError('CAPTCHA verification is required'));
  }

  try {
    const response = await fetch('https://hcaptcha.com/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.hcaptcha.secretKey,
        response: captchaToken,
      }),
    });

    const result = await response.json();

    if (!result.success) {
      return next(new ValidationError('CAPTCHA verification failed. Please try again.'));
    }

    // Strip the token from the body before it reaches the Zod validator —
    // it's not part of the register/login schema.
    delete req.body.captchaToken;
    next();
  } catch (err) {
    logger.error(`CAPTCHA verification request failed: ${err.message}`);
    return next(new ValidationError('CAPTCHA verification service unavailable. Please try again.'));
  }
}

module.exports = verifyCaptcha;