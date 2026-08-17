const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const evidenceService = require('../services/evidence.service');
const { ValidationError } = require('../utils/AppError');

const uploadEvidence = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ValidationError('At least one file is required');
  }
  const evidence = await evidenceService.uploadEvidence(req.params.id, req.user.userId, req.files);
  return success(res, {
    message: 'Evidence uploaded successfully',
    data: { evidence },
    statusCode: 201,
  });
});

const listEvidence = asyncHandler(async (req, res) => {
  const evidence = await evidenceService.listEvidenceForReport(req.params.id, req.user);
  return success(res, { message: 'Evidence retrieved', data: { evidence } });
});

const downloadEvidence = asyncHandler(async (req, res) => {
  const { url, originalFilename } =
    await evidenceService.getEvidenceDownloadUrl(
      req.params.evidenceId,
      req.user
    );

  return success(res, {
    message: 'Evidence download URL generated',
    data: {
      url,
      originalFilename,
    },
  });
});

module.exports = { uploadEvidence, listEvidence, downloadEvidence };