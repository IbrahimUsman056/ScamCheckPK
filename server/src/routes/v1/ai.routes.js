const express = require('express');
const controller = require('../../controllers/ai.controller');
const validate = require('../../middleware/validate');
const requireAuth = require('../../middleware/auth');
const { createRateLimiter } = require('../../middleware/rateLimit');
const { analyzeDescriptionSchema } = require('../../validators/ai.validator');

const router = express.Router();

const analyzeLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: 'Too many analysis requests. Please try again later.',
});

router.post('/analyze-description', requireAuth, analyzeLimiter, validate(analyzeDescriptionSchema), controller.analyzeDescription);

module.exports = router;