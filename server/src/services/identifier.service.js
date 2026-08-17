const Identifier = require('../models/Identifier');
const { normalizeIdentifier } = require('../utils/normalize');
const { sha256 } = require('../utils/hash');
const { ValidationError } = require('../utils/AppError');

/**
 * Finds (or creates, if a report is being filed against a never-seen
 * identifier — used starting Phase 4) the Identifier document for a
 * given type+rawValue, after normalizing and hashing it.
 */
async function findByTypeAndValue(type, rawValue) {
  const normalizedValue = normalizeIdentifier(type, rawValue);
  if (!normalizedValue) {
    throw new ValidationError(`Invalid value for identifier type "${type}"`);
  }

  const identifierHash = sha256(`${type}:${normalizedValue}`);
  const identifier = await Identifier.findOne({ type, identifierHash });

  return { identifier, normalizedValue, identifierHash };
}

async function findOrCreate(type, rawValue) {
  const { identifier, normalizedValue, identifierHash } = await findByTypeAndValue(type, rawValue);
  if (identifier) return identifier;

  return Identifier.create({
    type,
    rawValue,
    normalizedValue,
    identifierHash,
  });
}

module.exports = { findByTypeAndValue, findOrCreate };