const cron = require('node-cron');
const Identifier = require('../models/Identifier');
const { calculateRisk } = require('../services/riskScore.service');
const logger = require('../utils/logger');

/**
 * Nightly job: recalculates risk for every identifier that has at least
 * one report. The risk formula already weights recency (recencyMultiplier
 * in riskScore.service.js), but that decay only takes effect when a
 * recalculation actually runs. Without this job, an identifier's score
 * stays frozen at whatever it was during the last triggering action
 * (new report / verify / reject / dispute), even as old reports become
 * less relevant over time. This job is what makes decay actually happen.
 */
async function runRiskDecay() {
  const identifiers = await Identifier.find({ reportCount: { $gt: 0 } }).select('_id');
  logger.info(`[riskDecay job] Recalculating risk for ${identifiers.length} identifier(s)...`);

  let succeeded = 0;
  let failed = 0;

  for (const identifier of identifiers) {
    try {
      await calculateRisk(identifier._id);
      succeeded++;
    } catch (err) {
      failed++;
      logger.error(`[riskDecay job] Failed for identifier ${identifier._id}: ${err.message}`);
    }
  }

  logger.info(`[riskDecay job] Done. Succeeded: ${succeeded}, Failed: ${failed}`);
}

/**
 * Schedules the job to run once daily at 2:00 AM server time.
 * Called once from server.js on startup.
 */
function scheduleRiskDecayJob() {
  cron.schedule('0 2 * * *', () => {
    runRiskDecay().catch((err) => logger.error(`[riskDecay job] Unhandled error: ${err.message}`));
  });
  logger.info('Risk decay job scheduled (daily at 2:00 AM).');
}

module.exports = { scheduleRiskDecayJob, runRiskDecay };