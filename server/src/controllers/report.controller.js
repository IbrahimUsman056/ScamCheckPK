const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const reportService = require('../services/report.service');

const createReport = asyncHandler(async (req, res) => {
  const report = await reportService.createReport(req.user.userId, req.body);
  return success(res, {
    message: 'Report submitted successfully. It will be reviewed by our moderation team.',
    data: { report },
    statusCode: 201,
  });
});

const getMyReports = asyncHandler(async (req, res) => {
  const reports = await reportService.getMyReports(req.user.userId);
  return success(res, { message: 'Reports retrieved', data: { reports } });
});

const getReportById = asyncHandler(async (req, res) => {
  const report = await reportService.getReportById(req.params.id, req.user.userId);
  return success(res, { message: 'Report retrieved', data: { report } });
});

const updateReport = asyncHandler(async (req, res) => {
  const report = await reportService.updateReport(req.params.id, req.user.userId, req.body);
  return success(res, { message: 'Report updated successfully', data: { report } });
});

const withdrawReport = asyncHandler(async (req, res) => {
  const report = await reportService.withdrawReport(req.params.id, req.user.userId);
  return success(res, { message: 'Report withdrawn successfully', data: { report } });
});

module.exports = { createReport, getMyReports, getReportById, updateReport, withdrawReport };