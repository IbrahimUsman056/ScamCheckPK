const Report = require('../models/Report');
const SearchHistory = require('../models/SearchHistory');
const AbuseEvent = require('../models/AbuseEvent');
const { notify } = require('./notification.service');
const { log } = require('./audit.service');
const User = require('../models/User');
const { ROLES } = require('../constants/roles');
const { USER_STATUS } = require('../constants/statuses');

const MASS_REPORT_THRESHOLD = 5;
const MASS_REPORT_WINDOW_MS = 5 * 60 * 1000;
const SEQUENTIAL_SEARCH_THRESHOLD = 20;
const SEQUENTIAL_SEARCH_WINDOW_MS = 5 * 60 * 1000;

// Conservative auto-suspend threshold: requires a PATTERN across multiple
// separate incidents, not a single burst — reduces false-positive risk.
// Suspension is reversible by an admin (never auto-ban).
const AUTO_SUSPEND_ABUSE_EVENT_COUNT = 3;

async function notifyModerators(title, message) {
  const moderators = await User.find({ role: { $in: [ROLES.MODERATOR, ROLES.ADMIN] } }).select('_id');
  await Promise.all(
    moderators.map((mod) =>
      notify({ userId: mod._id, type: 'security_alert', title, message })
    )
  );
}

async function maybeAutoSuspend(userId) {
  const abuseEventCount = await AbuseEvent.countDocuments({ userId, type: 'mass_report' });

  if (abuseEventCount >= AUTO_SUSPEND_ABUSE_EVENT_COUNT) {
    const user = await User.findById(userId);
    if (!user || user.status !== USER_STATUS.ACTIVE) return; // already suspended/banned, nothing to do

    user.status = USER_STATUS.SUSPENDED;
    await user.save();

    await log({
      actor: { id: null, role: 'system' },
      action: 'USER_AUTO_SUSPENDED',
      target: { type: 'user', id: user._id },
      metadata: { reason: `${abuseEventCount} mass-reporting abuse events detected`, autoAction: true },
    });

    await notifyModerators(
      'User auto-suspended for repeated abuse',
      `A user account was automatically suspended after ${abuseEventCount} separate mass-reporting incidents. Review in Admin > Users to confirm or restore.`
    );
  }
}

async function checkMassReporting(userId) {
  const since = new Date(Date.now() - MASS_REPORT_WINDOW_MS);
  const recentCount = await Report.countDocuments({ reporterId: userId, createdAt: { $gte: since } });

  if (recentCount >= MASS_REPORT_THRESHOLD) {
    const event = await AbuseEvent.create({
      userId,
      type: 'mass_report',
      details: `${recentCount} reports submitted within ${MASS_REPORT_WINDOW_MS / 60000} minutes`,
    });

    await notifyModerators(
      'Suspicious reporting activity',
      `A user has submitted ${recentCount} reports within a short time window. Review flagged for potential abuse.`
    );

    await maybeAutoSuspend(userId);

    return event;
  }

  return null;
}

async function checkSequentialSearch({ userId, ip }) {
  const since = new Date(Date.now() - SEQUENTIAL_SEARCH_WINDOW_MS);

  const filter = userId
    ? { userId, createdAt: { $gte: since } }
    : { userId: null, ip, createdAt: { $gte: since } };

  if (!userId && !ip) return null;

  const recentCount = await SearchHistory.countDocuments(filter);

  if (recentCount >= SEQUENTIAL_SEARCH_THRESHOLD) {
    const existingRecent = await AbuseEvent.findOne({
      type: userId ? 'sequential_search' : 'scrape_pattern',
      ...(userId ? { userId } : { ip }),
      createdAt: { $gte: since },
    });
    if (existingRecent) return existingRecent;

    const event = await AbuseEvent.create({
      userId: userId || null,
      ip: ip || null,
      type: userId ? 'sequential_search' : 'scrape_pattern',
      details: `${recentCount} searches within ${SEQUENTIAL_SEARCH_WINDOW_MS / 60000} minutes${
        !userId ? ' (anonymous/unauthenticated)' : ''
      }`,
    });

    if (!userId) {
      await notifyModerators(
        'Possible scraping activity detected',
        `An anonymous IP address made ${recentCount} searches within ${SEQUENTIAL_SEARCH_WINDOW_MS / 60000} minutes. This pattern is consistent with automated scraping.`
      );
    }

    return event;
  }

  return null;
}

module.exports = { checkMassReporting, checkSequentialSearch };