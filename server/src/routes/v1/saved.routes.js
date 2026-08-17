const express = require('express');
const controller = require('../../controllers/savedIdentifier.controller');
const requireAuth = require('../../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, controller.create);
router.get('/', requireAuth, controller.list);
router.delete('/:id', requireAuth, controller.remove);

module.exports = router;