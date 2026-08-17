/**
 * Full demo data seeder — generates realistic-LOOKING but entirely
 * fabricated Pakistani identifiers, users, and reports for demo/testing
 * purposes. NO real people's personal information is used anywhere here;
 * every phone number, email, name, and account number is synthetically
 * generated.
 *
 * Run manually: node src/utils/seedDemoData.js
 * Safe to re-run — uses upsert-style logic where practical, but will
 * create duplicate reports if run twice. Intended for a fresh dev DB.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const env = require('../config/env');
const logger = require('../utils/logger');

const User = require('../models/User');
const Category = require('../models/Category');
const Identifier = require('../models/Identifier');
const Report = require('../models/Report');
const Evidence = require('../models/Evidence');
const Notification = require('../models/Notification');
const { hashPassword } = require('../security/passwordPolicy');
const { normalizeIdentifier } = require('../utils/normalize');
const { sha256 } = require('../utils/hash');
const { calculateRisk } = require('../services/riskScore.service');
const { REPORT_STATUS, REPORT_PRIORITY } = require('../constants/statuses');

// --- Fake name pools (common Pakistani first/last names, entirely generic) ---
const FIRST_NAMES = [
  'Ahmed', 'Ali', 'Bilal', 'Danish', 'Fahad', 'Hamza', 'Imran', 'Junaid', 'Kashif', 'Mustafa',
  'Nadia', 'Omar', 'Qasim', 'Rabia', 'Saad', 'Tahir', 'Usman', 'Waqas', 'Yasir', 'Zainab',
  'Ayesha', 'Bushra', 'Faiza', 'Hina', 'Iqra', 'Kiran', 'Mahnoor', 'Neha', 'Sana', 'Zara',
];
const LAST_NAMES = [
  'Khan', 'Malik', 'Sheikh', 'Butt', 'Chaudhry', 'Raza', 'Hussain', 'Abbasi', 'Farooq', 'Iqbal',
  'Javed', 'Qureshi', 'Siddiqui', 'Baig', 'Awan', 'Rana', 'Gill', 'Mirza', 'Dar', 'Soomro',
];
const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala'];
const PLATFORMS = ['Facebook Marketplace', 'OLX', 'Daraz', 'Instagram', 'WhatsApp', 'PakWheels', 'Direct Contact'];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randomDateWithinDays(daysAgo) {
  const ms = Date.now() - randomInt(0, daysAgo) * 24 * 60 * 60 * 1000;
  return new Date(ms);
}

// Generates a fake but validly-formatted Pakistani mobile number.
function fakePhoneNumber() {
  const prefix = randomFrom(['300', '301', '302', '303', '311', '321', '333', '345']);
  const rest = String(randomInt(1000000, 9999999));
  return `03${prefix.slice(1)}${rest}`.slice(0, 11);
}

function fakeEmail(firstName, lastName) {
  const domain = randomFrom(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com']);
  const num = randomInt(1, 999);
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${num}@${domain}`;
}

function fakeBankAccount() {
  return `PK${randomInt(10, 99)}FAKE${String(randomInt(1000000000, 9999999999))}`;
}

function fakeWebsite() {
  const words = ['deals', 'shop', 'store', 'mart', 'online', 'bazaar', 'trade'];
  return `${randomFrom(words)}${randomInt(100, 999)}.example.com`;
}

function fakeSocialUsername() {
  return `user_${crypto.randomBytes(4).toString('hex')}`;
}

async function seed() {
  await mongoose.connect(env.mongodbUri);
  logger.info('Connected. Seeding demo data...');

  // --- 1. Categories (idempotent — reuses seedCategories logic) ---
  const categoryNames = [
    'Marketplace Scam', 'Fake Product', 'Advance Payment Scam', 'Investment Scam',
    'Job Scam', 'Loan Scam', 'Phishing', 'Impersonation', 'Romance Scam',
    'Giveaway Scam', 'Rental Scam', 'Payment Fraud', 'Banking Fraud',
    'Account Takeover', 'Fake Website', 'Other',
  ];
  const categories = await Category.find({ name: { $in: categoryNames } });
  if (categories.length === 0) {
    throw new Error('No categories found. Run seedCategories.js first.');
  }
  logger.info(`Found ${categories.length} categories.`);

  // --- 2. Users (50 fake users) ---
  logger.info('Creating 50 fake users...');
  const passwordHash = await hashPassword('DemoPass123'); // same fake password for all demo accounts
  const users = [];

  for (let i = 0; i < 50; i++) {
    const firstName = randomFrom(FIRST_NAMES);
    const lastName = randomFrom(LAST_NAMES);
    const username = `${firstName.toLowerCase()}${lastName.toLowerCase()}${randomInt(1, 999)}`;
    const email = fakeEmail(firstName, lastName);

    const existing = await User.findOne({ username });
    if (existing) continue; // skip on re-run collisions

    const user = await User.create({
      fullName: `${firstName} ${lastName}`,
      username,
      email,
      phone: fakePhoneNumber(),
      passwordHash,
      role: 'user',
      status: 'active',
      emailVerified: true,
      reputationScore: randomInt(70, 130),
    });
    users.push(user);
  }
  logger.info(`Created ${users.length} users.`);

  if (users.length === 0) {
    logger.warn('No new users created (all usernames collided) — reusing any existing demo users for identifiers/reports.');
  }

  const allUsers = users.length > 0 ? users : await User.find({ role: 'user' }).limit(50);

  // --- 3. Identifiers (100 fake identifiers across all types) ---
  logger.info('Creating 100 fake identifiers...');
  const identifierTypes = ['phone', 'bank', 'easypaisa', 'jazzcash', 'email', 'website', 'social', 'txn'];
  const identifiers = [];

  for (let i = 0; i < 100; i++) {
    const type = randomFrom(identifierTypes);
    let rawValue;

    switch (type) {
      case 'phone':
      case 'easypaisa':
      case 'jazzcash':
        rawValue = fakePhoneNumber();
        break;
      case 'bank':
        rawValue = fakeBankAccount();
        break;
      case 'email':
        rawValue = fakeEmail(randomFrom(FIRST_NAMES), randomFrom(LAST_NAMES));
        break;
      case 'website':
        rawValue = fakeWebsite();
        break;
      case 'social':
        rawValue = fakeSocialUsername();
        break;
      case 'txn':
        rawValue = `TXN${randomInt(100000, 999999)}`;
        break;
    }

    const normalizedValue = normalizeIdentifier(type, rawValue);
    if (!normalizedValue) continue; // skip invalid generated values

    const identifierHash = sha256(`${type}:${normalizedValue}`);
    const existing = await Identifier.findOne({ type, identifierHash });
    if (existing) continue;

    const identifier = await Identifier.create({
      type,
      rawValue,
      normalizedValue,
      identifierHash,
      firstSeenAt: randomDateWithinDays(90),
    });
    identifiers.push(identifier);
  }
  logger.info(`Created ${identifiers.length} identifiers.`);

  // --- 4. Reports (200 fake reports, spread across identifiers/users/categories) ---
  logger.info('Creating 200 fake reports...');
  const descriptions = [
    'Seller asked for advance payment via mobile wallet then stopped responding after receiving the money.',
    'Claimed to be selling a phone at a great price, took payment, never delivered the item.',
    'Received a message claiming to be from my bank asking me to verify my account details urgently.',
    'Was offered a work-from-home job requiring an upfront registration fee, then the recruiter disappeared.',
    'Investment scheme promised guaranteed high returns within a week, but funds were never returned.',
    'Rental listing looked legitimate, paid a security deposit, but the property did not exist.',
    'Person on a dating app asked for money for an emergency after a few weeks of chatting.',
    'Won a fake giveaway and was asked to pay a "processing fee" to claim the prize.',
    'Bought an item on marketplace, seller sent a fake tracking number and never shipped anything.',
    'Received a call claiming to be a bank official asking for OTP to "verify" a transaction.',
  ];

  const identifiersToUse = identifiers.length > 0 ? identifiers : await Identifier.find().limit(100);
  const statuses = [
    REPORT_STATUS.PENDING, REPORT_STATUS.UNDER_REVIEW, REPORT_STATUS.VERIFIED,
    REPORT_STATUS.REJECTED, REPORT_STATUS.RESOLVED,
  ];
  const statusWeights = [0.25, 0.15, 0.35, 0.15, 0.10]; // roughly matches a realistic moderation funnel

  function weightedStatus() {
    const r = Math.random();
    let cumulative = 0;
    for (let i = 0; i < statuses.length; i++) {
      cumulative += statusWeights[i];
      if (r <= cumulative) return statuses[i];
    }
    return statuses[0];
  }

  const affectedIdentifierIds = new Set();
  let reportsCreated = 0;

  for (let i = 0; i < 200; i++) {
    if (identifiersToUse.length === 0 || allUsers.length === 0) break;

    const identifier = randomFrom(identifiersToUse);
    const reporter = randomFrom(allUsers);
    const category = randomFrom(categories);
    const status = weightedStatus();
    const createdAt = randomDateWithinDays(120);

    const report = await Report.create({
      identifierId: identifier._id,
      reporterId: reporter._id,
      category: category._id,
      amountLost: randomInt(0, 20) === 0 ? 0 : randomInt(2000, 600000),
      currency: 'PKR',
      incidentDate: createdAt,
      platform: randomFrom(PLATFORMS),
      description: randomFrom(descriptions),
      city: randomFrom(CITIES),
      referenceId: Math.random() > 0.5 ? `REF${randomInt(10000, 99999)}` : '',
      status,
      priority: REPORT_PRIORITY.LOW, // will be recalculated below
      statusHistory: [{ status, changedBy: reporter._id, changedAt: createdAt }],
      createdAt,
    });

    if (status === REPORT_STATUS.REJECTED) {
      // Rejected reports don't count toward the public total.
    } else {
      identifier.reportCount = (identifier.reportCount || 0) + 1;
    }
    identifier.lastReportAt = createdAt;
    await identifier.save();

    affectedIdentifierIds.add(identifier._id.toString());
    reportsCreated++;
  }
  logger.info(`Created ${reportsCreated} reports.`);

  // --- 5. Recalculate risk for every affected identifier ---
  logger.info(`Recalculating risk for ${affectedIdentifierIds.size} affected identifiers...`);
  let recalculated = 0;
  for (const id of affectedIdentifierIds) {
    try {
      await calculateRisk(id);
      recalculated++;
    } catch (err) {
      logger.warn(`Risk calculation failed for ${id}: ${err.message}`);
    }
  }
  logger.info(`Recalculated risk for ${recalculated} identifiers.`);

  // --- 6. A handful of demo notifications for realism ---
  logger.info('Creating sample notifications...');
  let notificationsCreated = 0;
  for (const user of allUsers.slice(0, 15)) {
    await Notification.create({
      userId: user._id,
      type: 'report_submitted',
      title: 'Report submitted',
      message: 'Your report has been submitted and is pending review.',
      isRead: Math.random() > 0.5,
    });
    notificationsCreated++;
  }
  logger.info(`Created ${notificationsCreated} notifications.`);

  logger.info('--- Demo data seeding complete ---');
  logger.info(`Users: ${allUsers.length} | Identifiers: ${identifiersToUse.length} | Reports: ${reportsCreated}`);
  logger.info('All demo users share the password: DemoPass123');
  logger.info('Example login: use any generated username/email with that password.');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  logger.error(err);
  process.exit(1);
});