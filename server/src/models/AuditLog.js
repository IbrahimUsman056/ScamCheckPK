const mongoose = require('mongoose');

/**
 * Append-only. No update/delete route is ever built for this model —
 * that's a deliberate omission, not an oversight. Admin-read-only.
 */
const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      role: { type: String, default: 'system' },
    },
    action: { type: String, required: true, index: true }, // e.g. 'REPORT_VERIFIED', 'USER_SUSPENDED'
    target: {
      type: { type: String, default: null }, // e.g. 'report', 'user', 'identifier'
      id: { type: mongoose.Schema.Types.ObjectId, default: null },
    },
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);