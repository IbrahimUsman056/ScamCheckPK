const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const notificationService = require('../services/notification.service');

const list = asyncHandler(async (req, res) => {
  const notifications = await notificationService.getForUser(req.user.userId);
  return success(res, { message: 'Notifications retrieved', data: { notifications } });
});

const markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user.userId);
  return success(res, { message: 'Notification marked as read', data: { notification } });
});

const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.userId);
  return success(res, { message: 'All notifications marked as read' });
});

module.exports = { list, markRead, markAllRead };