const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

/**
 * Central place to write audit log entries. Called from services/controllers
 * after a sensitive action succeeds. Never throws — an audit-log write
 * failure should never break the actual operation it's logging.
 */
async function log({ actor, action, target, ip, userAgent, metadata }) {
  try {
    await AuditLog.create({
      actor: actor || { id: null, role: 'system' },
      action,
      target: target || { type: null, id: null },
      ip: ip || null,
      userAgent: userAgent || null,
      metadata: metadata || {},
    });
  } catch (err) {
    logger.error(`Failed to write audit log for action "${action}": ${err.message}`);
  }
}

async function getLogs({ action, actorId, limit = 200 } = {}) {
  const filter = {};
  if (action) filter.action = action;
  if (actorId) filter['actor.id'] = actorId;

  return AuditLog.find(filter).sort({ timestamp: -1 }).limit(limit);
}

module.exports = { log, getLogs };