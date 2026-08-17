const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const moderationService = require('../services/moderation.service');

function meta(req) {
  return { ip: req.ip, userAgent: req.headers['user-agent'] };
}

const getQueue = asyncHandler(async (req, res) => {
  const { status, priority } = req.query;
  const reports = await moderationService.getQueue({ status, priority });
  return success(res, { message: 'Moderation queue retrieved', data: { reports } });
});

const getReport = asyncHandler(async (req, res) => {
  const report = await moderationService.getReportForModeration(req.params.id);
  return success(res, { message: 'Report retrieved', data: { report } });
});

const markUnderReview = asyncHandler(async (req, res) => {
  const report = await moderationService.markUnderReview(req.params.id, req.user.userId, meta(req));
  return success(res, { message: 'Report marked as under review', data: { report } });
});

const verify = asyncHandler(async (req, res) => {
  const report = await moderationService.verifyReport(req.params.id, req.user.userId, req.body.note, meta(req));
  return success(res, { message: 'Report verified', data: { report } });
});

const reject = asyncHandler(async (req, res) => {
  const report = await moderationService.rejectReport(req.params.id, req.user.userId, req.body.note, meta(req));
  return success(res, { message: 'Report rejected', data: { report } });
});

const requestInfo = asyncHandler(async (req, res) => {
  const report = await moderationService.requestInfo(req.params.id, req.user.userId, req.body.note, meta(req));
  return success(res, { message: 'Information request sent to reporter', data: { report } });
});

const flagSuspicious = asyncHandler(async (req, res) => {
  const report = await moderationService.flagSuspicious(req.params.id, req.user.userId, req.body.note, meta(req));
  return success(res, { message: 'Report flagged as suspicious', data: { report } });
});

const addNote = asyncHandler(async (req, res) => {
  const report = await moderationService.addNote(req.params.id, req.user.userId, req.body.note);
  return success(res, { message: 'Note added', data: { report } });
});

const getDisputeQueue = asyncHandler(async (req, res) => {
  const disputes = await moderationService.getDisputeQueue();
  return success(res, { message: 'Dispute queue retrieved', data: { disputes } });
});

const resolveDispute = asyncHandler(async (req, res) => {
  const dispute = await moderationService.resolveDispute(req.params.id, req.user.userId, req.body, meta(req));
  return success(res, { message: 'Dispute resolved', data: { dispute } });
});

module.exports = {
  getQueue,
  getReport,
  markUnderReview,
  verify,
  reject,
  requestInfo,
  flagSuspicious,
  addNote,
  getDisputeQueue,
  resolveDispute,
};