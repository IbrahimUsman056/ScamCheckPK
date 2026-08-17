const multer = require('multer');
const path = require('path');
const { ValidationError } = require('../utils/AppError');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Memory storage — file bytes stay in req.files[].buffer, never touch local
// disk, so we can hash them and stream them straight to Cloudinary.
const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype) || !allowedExtensions.includes(ext)) {
    return cb(new ValidationError('Only JPG, PNG, WEBP, and PDF files are allowed'));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: 5 },
});

module.exports = upload;