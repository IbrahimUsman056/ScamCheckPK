const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const aiAnalysisService = require('../services/aiAnalysis.service');

const analyzeDescription = asyncHandler(async (req, res) => {
  const result = aiAnalysisService.analyzeDescription(req.body.description);
  return success(res, {
    message: 'Analysis complete. This is advisory only and does not affect your report.',
    data: result,
  });
});

module.exports = { analyzeDescription };