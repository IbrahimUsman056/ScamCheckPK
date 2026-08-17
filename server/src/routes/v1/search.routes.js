const express = require('express');
const controller = require('../../controllers/search.controller');
const validateQuery = require('../../middleware/validateQuery');
const optionalAuth = require('../../middleware/optionalAuth');
const { createRateLimiter } = require('../../middleware/rateLimit');
const { searchQuerySchema } = require('../../validators/search.validator');

const router = express.Router();

// Per your spec: anonymous 30/hr, authenticated 100/hr. Since express-rate-limit
// applies one limiter per route, we use the higher authenticated limit here and
// additionally reject anonymous requests earlier via a dedicated lower limiter
// keyed the same way (by IP) — simplest correct approach without Redis yet.
const anonymousSearchLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: 'Search limit reached for guests. Please log in for a higher limit.',
});

const authenticatedSearchLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 100,
  message: 'Search limit reached. Please try again later.',
});

// Picks the right limiter based on whether optionalAuth found a valid user.
function searchRateLimit(req, res, next) {
  if (req.user) {
    return authenticatedSearchLimiter(req, res, next);
  }
  return anonymousSearchLimiter(req, res, next);
}

router.get('/', optionalAuth, searchRateLimit, validateQuery(searchQuerySchema), controller.search);

module.exports = router;