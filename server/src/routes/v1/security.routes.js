const express = require('express');
const controller = require('../../controllers/security.controller');
const requireAuth = require('../../middleware/auth');
const requireRole = require('../../middleware/rbac');
const { ROLES } = require('../../constants/roles');

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/events', controller.getSecurityEvents);
router.get('/abuse-events', controller.getAbuseEvents);
router.patch('/abuse-events/:id/review', controller.reviewAbuseEvent);
router.get('/audit-logs', controller.getAuditLogs);

module.exports = router;