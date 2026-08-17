const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const savedService = require('../services/savedIdentifier.service');

const create = asyncHandler(async (req, res) => {
  const saved = await savedService.saveIdentifier(req.user.userId, req.body);
  return success(res, { message: 'Identifier saved', data: { saved }, statusCode: 201 });
});

const list = asyncHandler(async (req, res) => {
  const saved = await savedService.listSaved(req.user.userId);
  return success(res, { message: 'Saved identifiers retrieved', data: { saved } });
});

const remove = asyncHandler(async (req, res) => {
  await savedService.deleteSaved(req.params.id, req.user.userId);
  return success(res, { message: 'Saved identifier removed' });
});

module.exports = { create, list, remove };