const express = require('express');
const controller = require('../../controllers/report.controller');
const validate = require('../../middleware/validate');
const requireAuth = require('../../middleware/auth');
const { createRateLimiter } = require('../../middleware/rateLimit');
const { createReportSchema, updateReportSchema } = require('../../validators/report.validator');

const router = express.Router();

// Per spec: 5 report submissions per hour per user.
const createReportLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Report submission limit reached. Please try again later.',
});

router.post('/', requireAuth, createReportLimiter, validate(createReportSchema), controller.createReport);
router.get('/me', requireAuth, controller.getMyReports);
router.get('/:id', requireAuth, controller.getReportById);
router.patch('/:id', requireAuth, validate(updateReportSchema), controller.updateReport);
router.post('/:id/withdraw', requireAuth, controller.withdrawReport);

module.exports = router;