const mongoose = require('mongoose');
const { RISK_LEVEL } = require('../constants/statuses');

const IDENTIFIER_TYPES = [
  'phone',
  'bank',
  'easypaisa',
  'jazzcash',
  'email',
  'website',
  'social',
  'txn',
];

const identifierSchema = new mongoose.Schema(
  {
    type: { type: String, enum: IDENTIFIER_TYPES, required: true },

    // Raw value is kept only for authorized (moderator/admin) viewing —
    // in a later security pass this should be encrypted at rest.
    rawValue: { type: String, required: true },

    normalizedValue: { type: String, required: true },
    identifierHash: { type: String, required: true }, // sha256(type + normalizedValue)

    currentRiskScore: { type: Number, default: 0 },
    riskLevel: {
      type: String,
      enum: Object.values(RISK_LEVEL),
      default: RISK_LEVEL.LOW,
    },

    blocklisted: { type: Boolean, default: false },
    blockReason: { type: String, default: null },

    reportCount: { type: Number, default: 0 }, // denormalized counter, updated in Phase 4
    verifiedReportCount: { type: Number, default: 0 },

    firstSeenAt: { type: Date, default: Date.now },
    lastReportAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One identifier per (type, hash) combination — prevents duplicate records
// for the same underlying value.
identifierSchema.index({ type: 1, identifierHash: 1 }, { unique: true });

module.exports = mongoose.model('Identifier', identifierSchema);