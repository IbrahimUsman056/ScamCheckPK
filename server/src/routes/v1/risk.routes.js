const express = require('express');
const controller = require('../../controllers/risk.controller');
const requireAuth = require('../../middleware/auth');

const router = express.Router();

router.post('/recalculate/:identifierId', requireAuth, controller.recalculate);
router.get('/history/:identifierId', requireAuth, controller.getHistory);

module.exports = router;