const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const adminService = require('../services/admin.service');
const systemSettingsService = require('../services/systemSettings.service');

function meta(req) {
  return { ip: req.ip, userAgent: req.headers['user-agent'] };
}

const listUsers = asyncHandler(async (req, res) => {
  const users = await adminService.listUsers(req.query);
  return success(res, { message: 'Users retrieved', data: { users } });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserStatus(req.params.id, req.body.status, req.user.userId, meta(req));
  return success(res, { message: 'User status updated', data: { user } });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserRole(req.params.id, req.body.role, req.user.userId, meta(req));
  return success(res, { message: 'User role updated', data: { user } });
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = await adminService.listAllCategories();
  return success(res, { message: 'Categories retrieved', data: { categories } });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await adminService.createCategory(req.body);
  return success(res, { message: 'Category created', data: { category }, statusCode: 201 });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await adminService.updateCategory(req.params.id, req.body);
  return success(res, { message: 'Category updated', data: { category } });
});

const blockIdentifier = asyncHandler(async (req, res) => {
  const identifier = await adminService.blockIdentifier(req.params.id, req.body.reason, req.user.userId, meta(req));
  return success(res, { message: 'Identifier blocked', data: { identifier } });
});

const unblockIdentifier = asyncHandler(async (req, res) => {
  const identifier = await adminService.unblockIdentifier(req.params.id);
  return success(res, { message: 'Identifier unblocked', data: { identifier } });
});

const listHighRiskIdentifiers = asyncHandler(async (req, res) => {
  const identifiers = await adminService.listHighRiskIdentifiers();
  return success(res, { message: 'High-risk identifiers retrieved', data: { identifiers } });
});

const listAllReports = asyncHandler(async (req, res) => {
  const reports = await adminService.listAllReports(req.query);
  return success(res, { message: 'Reports retrieved', data: { reports } });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await adminService.getAnalytics();
  return success(res, { message: 'Analytics retrieved', data: analytics });
});

const getSettings = asyncHandler(async (req, res) => {
  const settings = await systemSettingsService.listAllSettings();
  return success(res, { message: 'Settings retrieved', data: { settings } });
});

const updateSettings = asyncHandler(async (req, res) => {
  const setting = await systemSettingsService.updateSetting(
    req.params.key,
    req.body.value,
    req.user.userId,
    { ip: req.ip, userAgent: req.headers['user-agent'] }
  );
  return success(res, { message: 'Setting updated', data: { setting } });
});

module.exports = {
  listUsers,
  updateUserStatus,
  updateUserRole,
  listCategories,
  createCategory,
  updateCategory,
  blockIdentifier,
  unblockIdentifier,
  listHighRiskIdentifiers,
  listAllReports,
  getAnalytics,
  getSettings,
  updateSettings,
};