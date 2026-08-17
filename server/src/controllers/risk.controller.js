const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const riskScoreService = require('../services/riskScore.service');

// TEMPORARY: open to any authenticated user for Phase 6 testing purposes.
// This gets locked to moderator/admin-only in Phase 8, and wired
// automatically into verify/reject moderation actions instead of being
// manually triggered.
const recalculate = asyncHandler(async (req, res) => {
  const result = await riskScoreService.calculateRisk(req.params.identifierId);
  return success(res, { message: 'Risk score recalculated', data: result });
});

const getHistory = asyncHandler(async (req, res) => {
  const history = await riskScoreService.getRiskHistory(req.params.identifierId);
  return success(res, { message: 'Risk score history retrieved', data: { history } });
});

module.exports = { recalculate, getHistory };