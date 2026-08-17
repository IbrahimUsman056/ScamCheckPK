const express = require('express');
const controller = require('../../controllers/admin.controller');
const requireAuth = require('../../middleware/auth');
const requireRole = require('../../middleware/rbac');
const { ROLES } = require('../../constants/roles');

const router = express.Router();

// Admin-only — moderators do NOT inherit these routes.
router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/dashboard', controller.getAnalytics);
router.get('/analytics', controller.getAnalytics);

router.get('/users', controller.listUsers);
router.patch('/users/:id/status', controller.updateUserStatus);
router.patch('/users/:id/role', controller.updateUserRole);

router.get('/categories', controller.listCategories);
router.post('/categories', controller.createCategory);
router.patch('/categories/:id', controller.updateCategory);

router.get('/settings', controller.getSettings);
router.patch('/settings/:key', controller.updateSettings);

router.get('/identifiers/high-risk', controller.listHighRiskIdentifiers);
router.patch('/identifiers/:id/block', controller.blockIdentifier);
router.patch('/identifiers/:id/unblock', controller.unblockIdentifier);

router.get('/reports', controller.listAllReports);

module.exports = router;