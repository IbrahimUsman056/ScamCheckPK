const express = require('express');
const controller = require('../../controllers/dispute.controller');
const requireAuth = require('../../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, controller.create);
router.get('/me', requireAuth, controller.listMine);

module.exports = router;