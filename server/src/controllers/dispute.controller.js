const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const disputeService = require('../services/dispute.service');

const create = asyncHandler(async (req, res) => {
  const dispute = await disputeService.createDispute(req.user.userId, req.body);
  return success(res, { message: 'Dispute submitted', data: { dispute }, statusCode: 201 });
});

const listMine = asyncHandler(async (req, res) => {
  const disputes = await disputeService.getMyDisputes(req.user.userId);
  return success(res, { message: 'Disputes retrieved', data: { disputes } });
});

module.exports = { create, listMine };