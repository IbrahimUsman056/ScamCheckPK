const mongoose = require('mongoose');

const ABUSE_EVENT_TYPES = ['mass_report', 'scrape_pattern', 'sequential_search', 'duplicate_evidence'];

const abuseEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    ip: { type: String, default: null },
    type: { type: String, enum: ABUSE_EVENT_TYPES, required: true, index: true },
    details: { type: String, default: '' },
    autoFlagged: { type: Boolean, default: true },
    reviewed: { type: Boolean, default: false },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AbuseEvent', abuseEventSchema);
module.exports.ABUSE_EVENT_TYPES = ABUSE_EVENT_TYPES;