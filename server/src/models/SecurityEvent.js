const mongoose = require('mongoose');

const SECURITY_EVENT_TYPES = [
  'failed_login',
  'account_lockout',
  'rate_limit_violation',
  'abuse_flag',
  'suspicious_ip',
];

const securityEventSchema = new mongoose.Schema(
  {
    type: { type: String, enum: SECURITY_EVENT_TYPES, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SecurityEvent', securityEventSchema);
module.exports.SECURITY_EVENT_TYPES = SECURITY_EVENT_TYPES;