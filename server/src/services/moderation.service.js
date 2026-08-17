const Report = require('../models/Report');
const Identifier = require('../models/Identifier');
const Dispute = require('../models/Dispute');
const { notify } = require('./notification.service');
const { calculateRisk } = require('./riskScore.service');
const { log } = require('./audit.service');
const { REPORT_STATUS } = require('../constants/statuses');
const { NotFoundError, ValidationError } = require('../utils/AppError');

const REVIEWABLE_STATUSES = [REPORT_STATUS.PENDING, REPORT_STATUS.UNDER_REVIEW];

function sanitizeQueueReport(report) {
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
    moderationNotes: report.moderationNotes,
    statusHistory: report.statusHistory,
    createdAt: report.createdAt,
    reporterSummary: 'Community reporter',
  };
}

async function getQueue({ status, priority } = {}) {
  const filter = {};
  filter.status = status ? status : { $in: REVIEWABLE_STATUSES };
  if (priority) filter.priority = priority;

  const reports = await Report.find(filter)
    .populate('category', 'name')
    .populate('identifierId', 'type normalizedValue')
    .sort({ priority: -1, createdAt: 1 });

  return reports.map(sanitizeQueueReport);
}

async function getReportForModeration(reportId) {
  const report = await Report.findById(reportId)
    .populate('category', 'name')
    .populate('identifierId', 'type normalizedValue currentRiskScore riskLevel');
  if (!report) throw new NotFoundError('Report not found');
  return sanitizeQueueReport(report);
}

async function markUnderReview(reportId, moderatorId, requestMeta = {}) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');
  if (!REVIEWABLE_STATUSES.includes(report.status)) {
    throw new ValidationError('Only pending reports can be moved to under review');
  }

  report.status = REPORT_STATUS.UNDER_REVIEW;
  report.moderatorId = moderatorId;
  report.statusHistory.push({ status: REPORT_STATUS.UNDER_REVIEW, changedBy: moderatorId });
  await report.save();

  await notify({
    userId: report.reporterId,
    type: 'report_under_review',
    title: 'Your report is under review',
    message: 'A moderator has started reviewing your report.',
    relatedEntity: { type: 'report', id: report._id },
  });

  await log({
    actor: { id: moderatorId, role: 'moderator' },
    action: 'REPORT_UNDER_REVIEW',
    target: { type: 'report', id: report._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
  });

  return sanitizeQueueReport(report);
}

async function verifyReport(reportId, moderatorId, note, requestMeta = {}) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');
  if (!REVIEWABLE_STATUSES.includes(report.status)) {
    throw new ValidationError('Only pending/under-review reports can be verified');
  }

  report.status = REPORT_STATUS.VERIFIED;
  report.moderatorId = moderatorId;
  report.statusHistory.push({ status: REPORT_STATUS.VERIFIED, changedBy: moderatorId });
  if (note) {
    report.moderationNotes.push({ note, addedBy: moderatorId });
  }
  await report.save();

  await notify({
    userId: report.reporterId,
    type: 'report_verified',
    title: 'Your report has been verified',
    message: 'Your report was reviewed and verified by our moderation team. Thank you for helping keep the community safe.',
    relatedEntity: { type: 'report', id: report._id },
  });

  await calculateRisk(report.identifierId);

  await log({
    actor: { id: moderatorId, role: 'moderator' },
    action: 'REPORT_VERIFIED',
    target: { type: 'report', id: report._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { note },
  });

  return sanitizeQueueReport(report);
}

async function rejectReport(reportId, moderatorId, note, requestMeta = {}) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');
  if (!REVIEWABLE_STATUSES.includes(report.status)) {
    throw new ValidationError('Only pending/under-review reports can be rejected');
  }

  report.status = REPORT_STATUS.REJECTED;
  report.moderatorId = moderatorId;
  report.statusHistory.push({ status: REPORT_STATUS.REJECTED, changedBy: moderatorId });
  if (note) {
    report.moderationNotes.push({ note, addedBy: moderatorId });
  }
  await report.save();

  await Identifier.findByIdAndUpdate(report.identifierId, { $inc: { reportCount: -1 } });

  await notify({
    userId: report.reporterId,
    type: 'report_rejected',
    title: 'Your report was not verified',
    message: note
      ? `Your report was reviewed and could not be verified. Moderator note: ${note}`
      : 'Your report was reviewed and could not be verified due to insufficient evidence.',
    relatedEntity: { type: 'report', id: report._id },
  });

  await calculateRisk(report.identifierId);

  await log({
    actor: { id: moderatorId, role: 'moderator' },
    action: 'REPORT_REJECTED',
    target: { type: 'report', id: report._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { note },
  });

  return sanitizeQueueReport(report);
}

async function requestInfo(reportId, moderatorId, note, requestMeta = {}) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');
  if (!note) throw new ValidationError('A note explaining what info is needed is required');

  report.moderationNotes.push({ note: `[Info requested] ${note}`, addedBy: moderatorId });
  await report.save();

  await notify({
    userId: report.reporterId,
    type: 'report_under_review',
    title: 'Additional information requested',
    message: note,
    relatedEntity: { type: 'report', id: report._id },
  });

  await log({
    actor: { id: moderatorId, role: 'moderator' },
    action: 'REPORT_INFO_REQUESTED',
    target: { type: 'report', id: report._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { note },
  });

  return sanitizeQueueReport(report);
}

async function flagSuspicious(reportId, moderatorId, note, requestMeta = {}) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');

  report.moderationNotes.push({
    note: `[FLAGGED SUSPICIOUS] ${note || 'Flagged by moderator for review'}`,
    addedBy: moderatorId,
  });
  await report.save();

  await log({
    actor: { id: moderatorId, role: 'moderator' },
    action: 'REPORT_FLAGGED_SUSPICIOUS',
    target: { type: 'report', id: report._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { note },
  });

  return sanitizeQueueReport(report);
}

async function addNote(reportId, moderatorId, note) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');
  if (!note) throw new ValidationError('Note text is required');

  report.moderationNotes.push({ note, addedBy: moderatorId });
  await report.save();

  return sanitizeQueueReport(report);
}

// --- Disputes ---

function sanitizeDispute(dispute) {
  return {
    id: dispute._id,
    reportId: dispute.reportId,
    reason: dispute.reason,
    description: dispute.description,
    status: dispute.status,
    resolution: dispute.resolution,
    createdAt: dispute.createdAt,
  };
}

async function getDisputeQueue() {
  const disputes = await Dispute.find({ status: { $ne: 'resolved' } })
    .populate('reportId')
    .sort({ createdAt: 1 });
  return disputes.map(sanitizeDispute);
}

async function resolveDispute(disputeId, moderatorId, { outcome, resolution }, requestMeta = {}) {
  const dispute = await Dispute.findById(disputeId);
  if (!dispute) throw new NotFoundError('Dispute not found');

  const report = await Report.findById(dispute.reportId);
  if (!report) throw new NotFoundError('Associated report not found');

  if (outcome === 'uphold') {
    report.status = REPORT_STATUS.VERIFIED;
  } else if (outcome === 'reject_report') {
    report.status = REPORT_STATUS.REJECTED;
    await Identifier.findByIdAndUpdate(report.identifierId, { $inc: { reportCount: -1 } });
  } else {
    throw new ValidationError('Invalid outcome. Use "uphold" or "reject_report"');
  }

  report.statusHistory.push({ status: report.status, changedBy: moderatorId });
  await report.save();

  dispute.status = 'resolved';
  dispute.resolution = resolution || '';
  dispute.resolvedBy = moderatorId;
  await dispute.save();

  await notify({
    userId: dispute.raisedBy,
    type: 'dispute_update',
    title: 'Your dispute has been resolved',
    message: resolution || 'Your dispute has been reviewed and resolved.',
    relatedEntity: { type: 'report', id: report._id },
  });

  await calculateRisk(report.identifierId);

  await log({
    actor: { id: moderatorId, role: 'moderator' },
    action: 'DISPUTE_RESOLVED',
    target: { type: 'dispute', id: dispute._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { outcome, resolution },
  });

  return sanitizeDispute(dispute);
}

module.exports = {
  getQueue,
  getReportForModeration,
  markUnderReview,
  verifyReport,
  rejectReport,
  requestInfo,
  flagSuspicious,
  addNote,
  getDisputeQueue,
  resolveDispute,
};