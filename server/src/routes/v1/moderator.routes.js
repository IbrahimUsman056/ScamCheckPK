const express = require('express');
const controller = require('../../controllers/moderation.controller');
const requireAuth = require('../../middleware/auth');
const requireRole = require('../../middleware/rbac');
const { ROLES } = require('../../constants/roles');

const router = express.Router();

// Every route here requires moderator or admin role.
router.use(requireAuth, requireRole(ROLES.MODERATOR, ROLES.ADMIN));

router.get('/reports', controller.getQueue);
router.get('/reports/:id', controller.getReport);
router.patch('/reports/:id/under-review', controller.markUnderReview);
router.patch('/reports/:id/verify', controller.verify);
router.patch('/reports/:id/reject', controller.reject);
router.post('/reports/:id/request-info', controller.requestInfo);
router.post('/reports/:id/flag-suspicious', controller.flagSuspicious);
router.post('/reports/:id/notes', controller.addNote);

router.get('/disputes', controller.getDisputeQueue);
router.patch('/disputes/:id/resolve', controller.resolveDispute);

module.exports = router;