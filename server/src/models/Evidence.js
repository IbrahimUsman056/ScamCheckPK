const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema(
  {
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
    uploaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    originalFilename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },

    sha256Hash: { type: String, required: true, index: true },
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Evidence', default: null },

    // Cloudinary identifiers — needed to generate signed URLs and to delete
    // the file later. Never exposed directly to the client as-is.
    cloudinaryPublicId: { type: String, required: true },
    cloudinaryResourceType: { type: String, required: true }, // 'image' or 'raw' (for PDFs)
  },
  { timestamps: true }
);

module.exports = mongoose.model('Evidence', evidenceSchema);