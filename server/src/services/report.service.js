const Report = require('../models/Report');
const Identifier = require('../models/Identifier');
const Category = require('../models/Category');
const { findOrCreate } = require('./identifier.service');
const { notify } = require('./notification.service');
const { checkMassReporting } = require('./abuseDetection.service');
const { calculateRisk } = require('./riskScore.service');
const { notifyWatchersOfNewReport } = require('./savedIdentifier.service');
const { REPORT_STATUS, REPORT_PRIORITY, RISK_LEVEL } = require('../constants/statuses');
const { NotFoundError, AuthorizationError, ValidationError } = require('../utils/AppError');

function priorityFromRiskLevel(level) {
  switch (level) {
    case RISK_LEVEL.CRITICAL:
      return REPORT_PRIORITY.CRITICAL;
    case RISK_LEVEL.HIGH:
      return REPORT_PRIORITY.HIGH;
    case RISK_LEVEL.SUSPICIOUS:
    case RISK_LEVEL.MODERATE:
      return REPORT_PRIORITY.MEDIUM;
    default:
      return REPORT_PRIORITY.LOW;
  }
}

async function checkForSpike(identifierId) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentReports = await Report.find({ identifierId, createdAt: { $gte: since } }).select('reporterId');
  const uniqueReporters = new Set(recentReports.map((r) => r.reporterId.toString())).size;
  return recentReports.length >= 3 && uniqueReporters >= 2;
}

function sanitizeReportForOwner(report) {
  return {
    id: report._id,
    identifierId: report.identifierId,
    category: report.category,
    amountLost: report.amountLost,
    currency: report.currency,
    incidentDate: report.incidentDate,
    platform: report.platform,
    description: report.description,
    city: report.city,
    referenceId: report.referenceId,
    status: report.status,
    priority: report.priority,
    statusHistory: report.statusHistory,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
  };
}

async function createReport(userId, payload) {
  const category = await Category.findById(payload.category);
  if (!category || !category.active) {
    throw new ValidationError('Invalid or inactive category');
  }

  const identifier = await findOrCreate(payload.identifierType, payload.identifierValue);

  const report = await Report.create({
    identifierId: identifier._id,
    reporterId: userId,
    category: category._id,
    amountLost: payload.amountLost,
    currency: payload.currency,
    incidentDate: payload.incidentDate,
    platform: payload.platform,
    description: payload.description,
    city: payload.city,
    referenceId: payload.referenceId,
    status: REPORT_STATUS.PENDING,
    priority: REPORT_PRIORITY.LOW,
    statusHistory: [{ status: REPORT_STATUS.PENDING, changedBy: userId }],
  });

  identifier.reportCount += 1;
  identifier.lastReportAt = new Date();
  await identifier.save();

  const { level } = await calculateRisk(identifier._id);
  let priority = priorityFromRiskLevel(level);

  const isSpike = await checkForSpike(identifier._id);
  if (isSpike) {
    priority = REPORT_PRIORITY.CRITICAL;
  }

  report.priority = priority;
  await report.save();

  await notify({
    userId,
    type: 'report_submitted',
    title: 'Report submitted',
    message: `Your report for a ${identifier.type} identifier has been submitted and is pending review.`,
    relatedEntity: { type: 'report', id: report._id },
  });

  checkMassReporting(userId).catch(() => {});
  notifyWatchersOfNewReport(identifier._id, identifier.type).catch(() => {});

  return sanitizeReportForOwner(report);
}

async function getMyReports(userId) {
  const reports = await Report.find({ reporterId: userId })
    .populate('category', 'name')
    .sort({ createdAt: -1 });
  return reports.map(sanitizeReportForOwner);
}

async function getReportById(reportId, requestingUserId) {
  const report = await Report.findById(reportId).populate('category', 'name');
  if (!report) throw new NotFoundError('Report not found');

  if (report.reporterId.toString() !== requestingUserId) {
    throw new AuthorizationError('You do not have access to this report');
  }

  return sanitizeReportForOwner(report);
}

async function updateReport(reportId, userId, updates) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');

  if (report.reporterId.toString() !== userId) {
    throw new AuthorizationError('You do not have access to this report');
  }

  if (report.status !== REPORT_STATUS.PENDING) {
    throw new ValidationError('Only pending reports can be edited');
  }

  Object.assign(report, updates);
  await report.save();

  return sanitizeReportForOwner(report);
}

async function withdrawReport(reportId, userId) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');

  if (report.reporterId.toString() !== userId) {
    throw new AuthorizationError('You do not have access to this report');
  }

  if (report.status !== REPORT_STATUS.PENDING) {
    throw new ValidationError('Only pending reports can be withdrawn');
  }

  report.status = REPORT_STATUS.RESOLVED;
  report.statusHistory.push({ status: REPORT_STATUS.RESOLVED, changedBy: userId });
  await report.save();

  await Identifier.findByIdAndUpdate(report.identifierId, { $inc: { reportCount: -1 } });
  await calculateRisk(report.identifierId).catch(() => {});

  return sanitizeReportForOwner(report);
}

module.exports = {
  createReport,
  getMyReports,
  getReportById,
  updateReport,
  withdrawReport,
};