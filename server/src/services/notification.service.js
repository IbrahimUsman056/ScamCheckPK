const Notification = require('../models/Notification');

/**
 * Central place to create in-app notifications. Called from other services
 * (report creation today; moderation actions, disputes, security events
 * in later phases) rather than creating Notification docs inline elsewhere.
 */
async function notify({ userId, type, title, message, relatedEntity }) {
  return Notification.create({ userId, type, title, message, relatedEntity });
}

async function getForUser(userId, { unreadOnly = false } = {}) {
  const filter = { userId };
  if (unreadOnly) filter.isRead = false;
  return Notification.find(filter).sort({ createdAt: -1 }).limit(100);
}

async function markAsRead(notificationId, userId) {
  return Notification.findOneAndUpdate({ _id: notificationId, userId }, { isRead: true }, { new: true });
}

async function markAllAsRead(userId) {
  return Notification.updateMany({ userId, isRead: false }, { isRead: true });
}

module.exports = { notify, getForUser, markAsRead, markAllAsRead };