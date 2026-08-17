const express = require('express');
const controller = require('../../controllers/notification.controller');
const requireAuth = require('../../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, controller.list);
router.patch('/:id/read', requireAuth, controller.markRead);
router.patch('/read-all', requireAuth, controller.markAllRead);

module.exports = router;