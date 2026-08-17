const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'report_submitted',
  'report_under_review',
  'report_verified',
  'report_rejected',
  'dispute_update',
  'security_alert',
  'password_changed',
  'saved_identifier_new_report',
];

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    relatedEntity: {
      type: { type: String, default: null }, // e.g. 'report'
      id: { type: mongoose.Schema.Types.ObjectId, default: null },
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;