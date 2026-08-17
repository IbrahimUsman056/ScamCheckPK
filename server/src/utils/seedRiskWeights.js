/**
 * One-time seed script for default risk engine weights, mirroring the
 * point values that used to be hardcoded in riskScore.service.js.
 * Run manually: node src/utils/seedRiskWeights.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../config/env');
const SystemSetting = require('../models/SystemSetting');
const logger = require('./logger');

const DEFAULT_RISK_WEIGHTS = {
  key: 'risk_engine_weights',
  description: 'Point weights used by RiskScoreService to calculate identifier risk scores',
  value: {
    verifiedReportPointsPerReport: 6,
    verifiedReportPointsCap: 45,
    pendingReportPointsPerReport: 2,
    pendingReportPointsCap: 15,
    uniqueReporterPointsEach: 4,
    uniqueReporterPointsCap: 15,
    recencyPointsCap: 15,
    lossPointsCap: 12,
    lossPointsFullScaleAmount: 500000,
    categorySeverityPointsCap: 8,
    disputedReportPenaltyPerReport: 3,
    disputedReportPenaltyCap: 10,
    rejectedReportPenaltyPerReport: 2,
    rejectedReportPenaltyCap: 10,
  },
};

async function seed() {
  await mongoose.connect(env.mongodbUri);
  logger.info('Connected. Seeding risk engine weights...');

  await SystemSetting.updateOne(
    { key: DEFAULT_RISK_WEIGHTS.key },
    { $setOnInsert: DEFAULT_RISK_WEIGHTS },
    { upsert: true }
  );

  logger.info('Risk engine weights seeded.');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  logger.error(err);
  process.exit(1);
});