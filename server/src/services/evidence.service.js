const crypto = require('crypto');
const Evidence = require('../models/Evidence');
const Report = require('../models/Report');
const { uploadBuffer, getSignedUrl } = require('../config/storage');
const { NotFoundError, AuthorizationError } = require('../utils/AppError');
const { ROLES } = require('../constants/roles');

function sha256OfBuffer(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function sanitizeEvidence(evidence) {
  return {
    id: evidence._id,
    reportId: evidence.reportId,
    originalFilename: evidence.originalFilename,
    mimeType: evidence.mimeType,
    size: evidence.size,
    duplicateFlagged: !!evidence.duplicateOf,
    createdAt: evidence.createdAt,
    // cloudinaryPublicId intentionally excluded — access is only via the
    // signed-download endpoint, never a direct exposed path.
  };
}

async function uploadEvidence(reportId, userId, files) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');

  if (report.reporterId.toString() !== userId) {
    throw new AuthorizationError('You can only attach evidence to your own report');
  }

  const results = [];

  for (const file of files) {
    const hash = sha256OfBuffer(file.buffer);

    // Flag (not block) if identical file content was uploaded before,
    // anywhere in the system — moderators review the flag.
    const existingMatch = await Evidence.findOne({ sha256Hash: hash });

    const uploadResult = await uploadBuffer(file.buffer, {
      filename: `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`,
    });

    const evidence = await Evidence.create({
      reportId,
      uploaderId: userId,
      originalFilename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      sha256Hash: hash,
      duplicateOf: existingMatch ? existingMatch._id : null,
      cloudinaryPublicId: uploadResult.public_id,
      cloudinaryResourceType: uploadResult.resource_type,
    });

    results.push(sanitizeEvidence(evidence));
  }

  return results;
}

async function listEvidenceForReport(reportId, requestingUser) {
  const report = await Report.findById(reportId);
  if (!report) throw new NotFoundError('Report not found');

  const isOwner = report.reporterId.toString() === requestingUser.userId;
  const isPrivileged = [ROLES.MODERATOR, ROLES.ADMIN].includes(requestingUser.role);

  if (!isOwner && !isPrivileged) {
    throw new AuthorizationError('You do not have access to this evidence');
  }

  const evidenceList = await Evidence.find({ reportId }).sort({ createdAt: -1 });
  return evidenceList.map(sanitizeEvidence);
}

async function getEvidenceDownloadUrl(evidenceId, requestingUser) {
  const evidence = await Evidence.findById(evidenceId);
  if (!evidence) throw new NotFoundError('Evidence not found');

  const report = await Report.findById(evidence.reportId);
  if (!report) throw new NotFoundError('Associated report not found');

  const isOwner = report.reporterId.toString() === requestingUser.userId;
  const isPrivileged = [ROLES.MODERATOR, ROLES.ADMIN].includes(requestingUser.role);

  if (!isOwner && !isPrivileged) {
    throw new AuthorizationError('You do not have access to this evidence');
  }

  const url = getSignedUrl(evidence.cloudinaryPublicId, evidence.cloudinaryResourceType);
  return { url, originalFilename: evidence.originalFilename };
}

module.exports = {
  uploadEvidence,
  listEvidenceForReport,
  getEvidenceDownloadUrl,
};