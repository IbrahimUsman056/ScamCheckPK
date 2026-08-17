const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const { scheduleRiskDecayJob } = require('./jobs/riskDecay.job');

async function start() {
  await connectDB();

  const server = app.listen(env.port, () => {
    logger.info(`ScamCheck PK API listening on port ${env.port} [${env.nodeEnv}]`);
  });

  scheduleRiskDecayJob();

  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
    server.close(() => process.exit(1));
  });
}

start();