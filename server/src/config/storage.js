const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const env = require('../config/env');

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
});

/**
 * Storage abstraction — everything else in the app calls these functions
 * instead of touching Cloudinary directly, so a future switch (e.g. to S3)
 * only requires changing this one file.
 *
 * Evidence is uploaded to a private, non-public-facing folder. We use
 * resource_type "auto" so images and PDFs are both handled correctly.
 * type: "authenticated" means files are NOT publicly reachable by URL —
 * they require a signed URL generated per request, which our download
 * controller does after checking the requester's authorization.
 */
function uploadBuffer(buffer, { folder = 'scamcheck-evidence', filename } = {}) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: filename,
        resource_type: 'auto',
        type: 'authenticated', // not publicly accessible via a plain URL
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

function getSignedUrl(publicId, resourceType) {
  // Generates a short-lived signed URL — valid for a few minutes, so
  // evidence can never be accessed via a guessable/static link.
  return cloudinary.utils.private_download_url(publicId, null, {
    resource_type: resourceType,
    type: 'authenticated',
    expires_at: Math.floor(Date.now() / 1000) + 5 * 60, // 5 minutes
  });
}

async function deleteFile(publicId, resourceType) {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType, type: 'authenticated' });
}

module.exports = { uploadBuffer, getSignedUrl, deleteFile };