const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const Report = require('../models/Report');
const User = require('../models/User');

const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user.userId;

  const [statusCounts, user] = await Promise.all([
    Report.aggregate([
      { $match: { reporterId: new (require('mongoose').Types.ObjectId)(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    User.findById(userId).select('reputationScore'),
  ]);

  const counts = { pending: 0, under_review: 0, verified: 0, rejected: 0, disputed: 0, resolved: 0 };
  statusCounts.forEach((row) => {
    counts[row._id] = row.count;
  });

  const totalSubmitted = Object.values(counts).reduce((sum, c) => sum + c, 0);

  return success(res, {
    message: 'Dashboard stats retrieved',
    data: {
      totalReportsSubmitted: totalSubmitted,
      reportsByStatus: counts,
      reputationScore: user?.reputationScore ?? 100,
    },
  });
});

module.exports = { getDashboardStats };