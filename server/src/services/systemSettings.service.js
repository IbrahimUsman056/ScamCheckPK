const SystemSetting = require('../models/SystemSetting');
const { log } = require('./audit.service');
const { NotFoundError } = require('../utils/AppError');

/**
 * Simple in-process cache with a short TTL — risk score calculation runs
 * very frequently (on every report create/verify/reject/dispute, plus the
 * nightly decay job), so we avoid a DB round-trip on every single call.
 * Cache is invalidated immediately whenever an admin updates a setting.
 */
const cache = new Map();
const CACHE_TTL_MS = 60 * 1000;

async function getSetting(key) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.value;
  }

  const setting = await SystemSetting.findOne({ key });
  if (!setting) throw new NotFoundError(`Setting "${key}" not found`);

  cache.set(key, { value: setting.value, timestamp: Date.now() });
  return setting.value;
}

async function updateSetting(key, value, actorId, requestMeta = {}) {
  const setting = await SystemSetting.findOneAndUpdate(
    { key },
    { value, updatedBy: actorId },
    { new: true }
  );
  if (!setting) throw new NotFoundError(`Setting "${key}" not found`);

  cache.delete(key); // force fresh read next time

  await log({
    actor: { id: actorId, role: 'admin' },
    action: 'SETTINGS_CHANGED',
    target: { type: 'system_setting', id: setting._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { key, newValue: value },
  });

  return setting;
}

async function listAllSettings() {
  return SystemSetting.find().sort({ key: 1 });
}

module.exports = { getSetting, updateSetting, listAllSettings };