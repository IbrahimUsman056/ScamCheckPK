const mongoose = require('mongoose');
const { REPORT_STATUS, REPORT_PRIORITY } = require('../constants/statuses');

const reportSchema = new mongoose.Schema(
  {
    identifierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Identifier', required: true, index: true },
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // never exposed publicly

    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },

    amountLost: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'PKR' },

    incidentDate: { type: Date, required: true },
    platform: { type: String, trim: true, default: '' },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    city: { type: String, trim: true, default: '' }, // coarse location only, optional
    referenceId: { type: String, trim: true, default: '' },

    status: {
      type: String,
      enum: Object.values(REPORT_STATUS),
      default: REPORT_STATUS.PENDING,
    },
    priority: {
      type: String,
      enum: Object.values(REPORT_PRIORITY),
      default: REPORT_PRIORITY.LOW,
    },

    moderatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    moderationNotes: [
      {
        note: String,
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        addedAt: { type: Date, default: Date.now },
      },
    ],

    statusHistory: [
      {
        status: { type: String, enum: Object.values(REPORT_STATUS) },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

reportSchema.index({ status: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ category: 1 });

module.exports = mongoose.model('Report', reportSchema);