const Dispute = require('../models/Dispute');
const Report = require('../models/Report');
const { NotFoundError, ValidationError } = require('../utils/AppError');

async function createDispute(userId, { reportId, reason, description, contactInfo }) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');

  if (!['verified', 'under_review'].includes(report.status)) {
    throw new ValidationError('Only reports that are under review or verified can be disputed');
  }

  const dispute = await Dispute.create({
    reportId,
    raisedBy: userId,
    reason,
    description,
    contactInfo: contactInfo || '',
  });

  report.status = 'disputed';
  report.statusHistory.push({ status: 'disputed', changedBy: userId });
  await report.save();

  return sanitizeDispute(dispute);
}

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

async function getMyDisputes(userId) {
  const disputes = await Dispute.find({ raisedBy: userId }).sort({ createdAt: -1 });
  return disputes.map(sanitizeDispute);
}

module.exports = { createDispute, getMyDisputes };