const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const searchService = require('../services/search.service');

const search = asyncHandler(async (req, res) => {
  const { type, value } = req.query;
  const result = await searchService.search({
    type,
    value,
    userId: req.user?.userId,
    ip: req.ip,
  });
  return success(res, { message: 'Search completed', data: result });
});

module.exports = { search };