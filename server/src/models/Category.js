const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    // Used by the risk engine (Phase 6) to weight how severe a category is
    // when calculating a risk score. Admin-editable later (Phase 9).
    severityWeight: { type: Number, default: 5, min: 1, max: 10 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);