/**
 * One-time seed script for default scam categories, per the spec.
 * Run manually: node src/utils/seedCategories.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../config/env');
const Category = require('../models/Category');
const logger = require('./logger');

const DEFAULT_CATEGORIES = [
  { name: 'Marketplace Scam', severityWeight: 6 },
  { name: 'Fake Product', severityWeight: 5 },
  { name: 'Advance Payment Scam', severityWeight: 7 },
  { name: 'Investment Scam', severityWeight: 9 },
  { name: 'Job Scam', severityWeight: 7 },
  { name: 'Loan Scam', severityWeight: 6 },
  { name: 'Phishing', severityWeight: 8 },
  { name: 'Impersonation', severityWeight: 7 },
  { name: 'Romance Scam', severityWeight: 8 },
  { name: 'Giveaway Scam', severityWeight: 5 },
  { name: 'Rental Scam', severityWeight: 6 },
  { name: 'Payment Fraud', severityWeight: 7 },
  { name: 'Banking Fraud', severityWeight: 9 },
  { name: 'Account Takeover', severityWeight: 9 },
  { name: 'Fake Website', severityWeight: 6 },
  { name: 'Other', severityWeight: 3 },
];

async function seed() {
  await mongoose.connect(env.mongodbUri);
  logger.info('Connected. Seeding categories...');

  for (const cat of DEFAULT_CATEGORIES) {
    await Category.updateOne({ name: cat.name }, { $setOnInsert: cat }, { upsert: true });
  }

  logger.info(`Seeded ${DEFAULT_CATEGORIES.length} categories.`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  logger.error(err);
  process.exit(1);
});