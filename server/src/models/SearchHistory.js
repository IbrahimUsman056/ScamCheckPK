const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  ip: { type: String, default: null, index: true }, // tracked for anonymous abuse detection
  identifierType: { type: String, required: true },
  identifierHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 },
});

module.exports = mongoose.model('SearchHistory', searchHistorySchema);