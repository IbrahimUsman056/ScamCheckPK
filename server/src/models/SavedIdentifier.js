const mongoose = require('mongoose');

const savedIdentifierSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    identifierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Identifier', required: true },
    label: { type: String, trim: true, default: '' },
    notifyOnNewReport: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// A user can only save a given identifier once.
savedIdentifierSchema.index({ userId: 1, identifierId: 1 }, { unique: true });

module.exports = mongoose.model('SavedIdentifier', savedIdentifierSchema);