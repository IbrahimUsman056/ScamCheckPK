const mongoose = require('mongoose');
const User = require('../models/User');
const Report = require('../models/Report');
const Identifier = require('../models/Identifier');
const Category = require('../models/Category');
const { ROLES, ALL_ROLES } = require('../constants/roles');
const { USER_STATUS, REPORT_STATUS } = require('../constants/statuses');
const { NotFoundError, ValidationError } = require('../utils/AppError');
const { log } = require('./audit.service');

// --- Users ---

function sanitizeUserForAdmin(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    emailVerified: user.emailVerified,
    reputationScore: user.reputationScore,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

async function listUsers({ role, status, search } = {}) {
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { email: { $regex: search, $options: 'i' } },
      { username: { $regex: search, $options: 'i' } },
      { fullName: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
  return users.map(sanitizeUserForAdmin);
}

async function updateUserStatus(userId, status, actorId, requestMeta = {}) {
  if (!Object.values(USER_STATUS).includes(status)) {
    throw new ValidationError('Invalid status');
  }
  const user = await User.findByIdAndUpdate(userId, { status }, { new: true });
  if (!user) throw new NotFoundError('User not found');

  await log({
    actor: { id: actorId, role: 'admin' },
    action: status === 'banned' ? 'USER_BANNED' : status === 'suspended' ? 'USER_SUSPENDED' : 'USER_RESTORED',
    target: { type: 'user', id: user._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
  });

  return sanitizeUserForAdmin(user);
}

async function updateUserRole(userId, role, actorId, requestMeta = {}) {
  if (!ALL_ROLES.includes(role)) {
    throw new ValidationError('Invalid role');
  }
  const user = await User.findByIdAndUpdate(userId, { role }, { new: true });
  if (!user) throw new NotFoundError('User not found');

  await log({
    actor: { id: actorId, role: 'admin' },
    action: 'USER_ROLE_CHANGED',
    target: { type: 'user', id: user._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { newRole: role },
  });

  return sanitizeUserForAdmin(user);
}

// --- Categories ---

async function listAllCategories() {
  return Category.find().sort({ name: 1 });
}

async function createCategory({ name, description, severityWeight }) {
  const existing = await Category.findOne({ name });
  if (existing) throw new ValidationError('A category with this name already exists');
  return Category.create({ name, description, severityWeight });
}

async function updateCategory(categoryId, updates) {
  const category = await Category.findByIdAndUpdate(categoryId, updates, { new: true });
  if (!category) throw new NotFoundError('Category not found');
  return category;
}

// --- Identifiers / Blocklist ---

async function blockIdentifier(identifierId, reason, actorId, requestMeta = {}) {
  if (!reason) throw new ValidationError('A reason is required to block an identifier');
  const identifier = await Identifier.findByIdAndUpdate(
    identifierId,
    { blocklisted: true, blockReason: reason },
    { new: true }
  );
  if (!identifier) throw new NotFoundError('Identifier not found');

  await log({
    actor: { id: actorId, role: 'admin' },
    action: 'IDENTIFIER_BLOCKED',
    target: { type: 'identifier', id: identifier._id },
    ip: requestMeta.ip,
    userAgent: requestMeta.userAgent,
    metadata: { reason },
  });

  return identifier;
}

async function unblockIdentifier(identifierId) {
  const identifier = await Identifier.findByIdAndUpdate(
    identifierId,
    { blocklisted: false, blockReason: null },
    { new: true }
  );
  if (!identifier) throw new NotFoundError('Identifier not found');
  return identifier;
}

async function listHighRiskIdentifiers() {
  return Identifier.find({ currentRiskScore: { $gte: 61 } })
    .sort({ currentRiskScore: -1 })
    .limit(100);
}

// --- Reports (admin-level view, full access unlike user/moderator views) ---

async function listAllReports({ status, category } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;

  const reports = await Report.find(filter)
    .populate('category', 'name')
    .populate('identifierId', 'type normalizedValue riskLevel currentRiskScore')
    .sort({ createdAt: -1 })
    .limit(200);

  return reports;
}

// --- Analytics ---

async function getAnalytics() {
  const [
    totalUsers,
    activeUsers,
    totalReports,
    reportsByStatus,
    totalLossAgg,
    highRiskCount,
    blockedCount,
    reportsByCategory,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: USER_STATUS.ACTIVE }),
    Report.countDocuments(),
    Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Report.aggregate([
      { $match: { status: { $in: [REPORT_STATUS.VERIFIED, REPORT_STATUS.PENDING, REPORT_STATUS.UNDER_REVIEW] } } },
      { $group: { _id: null, total: { $sum: '$amountLost' } } },
    ]),
    Identifier.countDocuments({ currentRiskScore: { $gte: 61 } }),
    Identifier.countDocuments({ blocklisted: true }),
    Report.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoryInfo' } },
      { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
      { $project: { name: '$categoryInfo.name', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const statusCounts = { pending: 0, under_review: 0, verified: 0, rejected: 0, disputed: 0, resolved: 0 };
  reportsByStatus.forEach((row) => {
    statusCounts[row._id] = row.count;
  });

  return {
    totalUsers,
    activeUsers,
    totalReports,
    reportsByStatus: statusCounts,
    totalReportedLoss: totalLossAgg[0]?.total || 0,
    highRiskIdentifierCount: highRiskCount,
    blockedIdentifierCount: blockedCount,
    reportsByCategory,
    verificationRate:
      totalReports > 0 ? Math.round((statusCounts.verified / totalReports) * 100) : 0,
  };
}

module.exports = {
  listUsers,
  updateUserStatus,
  updateUserRole,
  listAllCategories,
  createCategory,
  updateCategory,
  blockIdentifier,
  unblockIdentifier,
  listHighRiskIdentifiers,
  listAllReports,
  getAnalytics,
};