const mongoose = require('mongoose');
const { RISK_LEVEL } = require('../constants/statuses');

const riskScoreSchema = new mongoose.Schema(
  {
    identifierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Identifier', required: true, index: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    level: { type: String, enum: Object.values(RISK_LEVEL), required: true },

    // Itemized breakdown powering the explainability UI, e.g.
    // { label: "17 verified reports", weight: 30 }
    factors: [
      {
        label: { type: String, required: true },
        weight: { type: Number, required: true },
      },
    ],

    engineVersion: { type: String, default: 'rule-based-v1' },
    calculatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

riskScoreSchema.index({ identifierId: 1, calculatedAt: -1 });

module.exports = mongoose.model('RiskScore', riskScoreSchema);