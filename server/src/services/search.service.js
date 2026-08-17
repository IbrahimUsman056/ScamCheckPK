const Identifier = require('../models/Identifier');
const SearchHistory = require('../models/SearchHistory');
const RiskScore = require('../models/RiskScore');
const { findByTypeAndValue } = require('./identifier.service');
const { checkSequentialSearch } = require('./abuseDetection.service');
const { maskIdentifier } = require('../utils/mask');

async function search({ type, value, userId, ip }) {
  const { identifier, normalizedValue, identifierHash } = await findByTypeAndValue(type, value);

  await SearchHistory.create({
    userId: userId || null,
    ip: userId ? null : ip || null, // only store IP for anonymous searches — logged-in users are already identifiable by userId, no need to also retain their IP here
    identifierType: type,
    identifierHash,
  });

  // Now checked regardless of login status.
  checkSequentialSearch({ userId, ip }).catch(() => {});

  if (!identifier) {
    return {
      found: false,
      type,
      maskedIdentifier: maskIdentifier(type, normalizedValue),
      riskScore: 0,
      riskLevel: 'LOW',
      reportCount: 0,
      verifiedReportCount: 0,
      riskFactors: [],
      message: 'No reports have been submitted for this identifier yet.',
    };
  }

  const latestRiskScore = await RiskScore.findOne({ identifierId: identifier._id }).sort({ calculatedAt: -1 });

  return {
    found: true,
    type: identifier.type,
    maskedIdentifier: maskIdentifier(identifier.type, identifier.normalizedValue),
    riskScore: identifier.currentRiskScore,
    riskLevel: identifier.riskLevel,
    reportCount: identifier.reportCount,
    verifiedReportCount: identifier.verifiedReportCount,
    riskFactors: latestRiskScore?.factors || [],
    blocklisted: identifier.blocklisted,
    blockReason: identifier.blocklisted ? identifier.blockReason : undefined,
    lastReportAt: identifier.lastReportAt,
    message: `${identifier.reportCount} report(s) have been submitted for this identifier. Reports are community submitted and may contain inaccurate information.`,
  };
}

module.exports = { search };