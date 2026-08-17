const express = require('express');
const { success } = require('../../utils/apiResponse');

const router = express.Router();

router.get('/', (req, res) => {
  return success(res, {
    message: 'ScamCheck PK API is running',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
});

module.exports = router;