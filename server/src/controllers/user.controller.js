const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const User = require('../models/User');
const SearchHistory = require('../models/SearchHistory');
const { maskIdentifier } = require('../utils/mask');
const { NotFoundError } = require('../utils/AppError');

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);
  if (!user) throw new NotFoundError('User not found');

  return success(res, {
    message: 'User retrieved',
    data: {
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        emailVerified: user.emailVerified,
        reputationScore: user.reputationScore,
        createdAt: user.createdAt,
      },
    },
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const { fullName, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.userId,
    { $set: { ...(fullName && { fullName }), ...(phone && { phone }) } },
    { new: true }
  );
  return success(res, {
    message: 'Profile updated',
    data: { user: { fullName: user.fullName, phone: user.phone } },
  });
});

const getSearchHistory = asyncHandler(async (req, res) => {
  const history = await SearchHistory.find({ userId: req.user.userId }).sort({ createdAt: -1 }).limit(100);
  // We only stored hashes, never raw values — so we show type + masked
  // "unknown value" placeholder is avoided; we just show type + timestamp,
  // which matches the spec's privacy-first approach to search history.
  return success(res, {
    message: 'Search history retrieved',
    data: {
      history: history.map((h) => ({
        id: h._id,
        identifierType: h.identifierType,
        searchedAt: h.createdAt,
      })),
    },
  });
});

const deleteSearchHistoryItem = asyncHandler(async (req, res) => {
  await SearchHistory.deleteOne({ _id: req.params.id, userId: req.user.userId });
  return success(res, { message: 'History item deleted' });
});

const clearSearchHistory = asyncHandler(async (req, res) => {
  await SearchHistory.deleteMany({ userId: req.user.userId });
  return success(res, { message: 'Search history cleared' });
});

module.exports = { getMe, updateMe, getSearchHistory, deleteSearchHistoryItem, clearSearchHistory };