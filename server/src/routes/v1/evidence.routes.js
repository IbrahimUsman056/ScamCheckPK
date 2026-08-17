const express = require('express');
const controller = require('../../controllers/evidence.controller');
const requireAuth = require('../../middleware/auth');
const upload = require('../../middleware/upload');
const { createRateLimiter } = require('../../middleware/rateLimit');

const router = express.Router();

const uploadLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: 'Upload limit reached. Please try again later.',
});

// Mounted at /reports/:id/evidence and /evidence/:evidenceId/download in index.js
router.post('/reports/:id/evidence', requireAuth, uploadLimiter, upload.array('files', 5), controller.uploadEvidence);
router.get('/reports/:id/evidence', requireAuth, controller.listEvidence);
router.get('/evidence/:evidenceId/download', requireAuth, controller.downloadEvidence);

module.exports = router;