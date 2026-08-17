const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const SecurityEvent = require('../models/SecurityEvent');
const AbuseEvent = require('../models/AbuseEvent');
const auditService = require('../services/audit.service');

const getSecurityEvents = asyncHandler(async (req, res) => {
  const events = await SecurityEvent.find().sort({ createdAt: -1 }).limit(200);
  return success(res, { message: 'Security events retrieved', data: { events } });
});

const getAbuseEvents = asyncHandler(async (req, res) => {
  const events = await AbuseEvent.find().sort({ createdAt: -1 }).limit(200);
  return success(res, { message: 'Abuse events retrieved', data: { events } });
});

const reviewAbuseEvent = asyncHandler(async (req, res) => {
  const event = await AbuseEvent.findByIdAndUpdate(
    req.params.id,
    { reviewed: true, reviewedBy: req.user.userId },
    { new: true }
  );
  return success(res, { message: 'Abuse event marked as reviewed', data: { event } });
});

const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await auditService.getLogs(req.query);
  return success(res, { message: 'Audit logs retrieved', data: { logs } });
});

module.exports = { getSecurityEvents, getAbuseEvents, reviewAbuseEvent, getAuditLogs };