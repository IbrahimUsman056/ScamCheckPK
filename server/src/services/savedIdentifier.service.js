const SavedIdentifier = require('../models/SavedIdentifier');
const { findByTypeAndValue } = require('./identifier.service');
const { maskIdentifier } = require('../utils/mask');
const { notify } = require('./notification.service');
const { ValidationError, NotFoundError, AuthorizationError } = require('../utils/AppError');

async function saveIdentifier(userId, { type, value, label, notifyOnNewReport }) {
  const { identifier } = await findByTypeAndValue(type, value);
  if (!identifier) {
    throw new ValidationError('This identifier has no history yet — search it first before saving');
  }

  const existing = await SavedIdentifier.findOne({ userId, identifierId: identifier._id });
  if (existing) {
    throw new ValidationError('You have already saved this identifier');
  }

  const saved = await SavedIdentifier.create({
    userId,
    identifierId: identifier._id,
    label: label || '',
    notifyOnNewReport: notifyOnNewReport !== undefined ? notifyOnNewReport : true,
  });

  return sanitizeSaved(saved, identifier);
}

function sanitizeSaved(saved, identifier) {
  return {
    id: saved._id,
    label: saved.label,
    notifyOnNewReport: saved.notifyOnNewReport,
    identifier: {
      type: identifier.type,
      maskedIdentifier: maskIdentifier(identifier.type, identifier.normalizedValue),
      riskLevel: identifier.riskLevel,
      riskScore: identifier.currentRiskScore,
      reportCount: identifier.reportCount,
    },
    createdAt: saved.createdAt,
  };
}

async function listSaved(userId) {
  const saved = await SavedIdentifier.find({ userId }).populate('identifierId').sort({ createdAt: -1 });
  return saved
    .filter((s) => s.identifierId)
    .map((s) => sanitizeSaved(s, s.identifierId));
}

async function deleteSaved(savedId, userId) {
  const saved = await SavedIdentifier.findById(savedId);
  if (!saved) throw new NotFoundError('Saved identifier not found');
  if (saved.userId.toString() !== userId) {
    throw new AuthorizationError('You do not have access to this saved identifier');
  }
  await saved.deleteOne();
}

/**
 * Called after a new report is created against an identifier. Finds every
 * user who saved this identifier with notifyOnNewReport enabled and fires
 * a notification. This is what makes the previously-dead notifyOnNewReport
 * field actually do something.
 */
async function notifyWatchersOfNewReport(identifierId, identifierType) {
  const watchers = await SavedIdentifier.find({
    identifierId,
    notifyOnNewReport: true,
  });

  await Promise.all(
    watchers.map((watcher) =>
      notify({
        userId: watcher.userId,
        type: 'saved_identifier_new_report',
        title: 'New report on a saved identifier',
        message: watcher.label
          ? `A new report was submitted for "${watcher.label}" (${identifierType}).`
          : `A new report was submitted for one of your saved ${identifierType} identifiers.`,
        relatedEntity: { type: 'identifier', id: identifierId },
      })
    )
  );
}

module.exports = { saveIdentifier, listSaved, deleteSaved, notifyWatchersOfNewReport };