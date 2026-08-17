const express = require('express');
const requireAuth = require('../../middleware/auth');
const userController = require('../../controllers/user.controller');
const dashboardController = require('../../controllers/dashboard.controller');

const router = express.Router();

router.get('/me', requireAuth, userController.getMe);
router.patch('/me', requireAuth, userController.updateMe);
router.get('/me/dashboard', requireAuth, dashboardController.getDashboardStats);
router.get('/me/history', requireAuth, userController.getSearchHistory);
router.delete('/me/history/:id', requireAuth, userController.deleteSearchHistoryItem);
router.delete('/me/history', requireAuth, userController.clearSearchHistory);

module.exports = router;