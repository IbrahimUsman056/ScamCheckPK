const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const searchRoutes = require('./search.routes');
const reportRoutes = require('./report.routes');
const categoryRoutes = require('./category.routes');
const evidenceRoutes = require('./evidence.routes');
const riskRoutes = require('./risk.routes');
const userRoutes = require('./user.routes');
const savedRoutes = require('./saved.routes');
const notificationRoutes = require('./notification.routes');
const disputeRoutes = require('./dispute.routes');
const moderatorRoutes = require('./moderator.routes');
const adminRoutes = require('./admin.routes');
const securityRoutes = require('./security.routes');
const aiRoutes = require('./ai.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/search', searchRoutes);
router.use('/reports', reportRoutes);
router.use('/categories', categoryRoutes);
router.use('/', evidenceRoutes);
router.use('/risk', riskRoutes);
router.use('/users', userRoutes);
router.use('/saved', savedRoutes);
router.use('/notifications', notificationRoutes);
router.use('/disputes', disputeRoutes);
router.use('/moderator', moderatorRoutes);
router.use('/admin', adminRoutes);
router.use('/security', securityRoutes);
router.use('/ai', aiRoutes);

module.exports = router;