const Identifier = require('../models/Identifier');
const Report = require('../models/Report');
const RiskScore = require('../models/RiskScore');
const { getSetting } = require('./systemSettings.service');
const { REPORT_STATUS, RISK_LEVEL } = require('../constants/statuses');
const { NotFoundError } = require('../utils/AppError');

// Fallback weights used only if the SystemSetting hasn't been seeded yet —
// keeps the engine from crashing on a fresh, unseeded database.
const FALLBACK_WEIGHTS = {
  verifiedReportPointsPerReport: 6,
  verifiedReportPointsCap: 45,
  pendingReportPointsPerReport: 2,
  pendingReportPointsCap: 15,
  uniqueReporterPointsEach: 4,
  uniqueReporterPointsCap: 15,
  recencyPointsCap: 15,
  lossPointsCap: 12,
  lossPointsFullScaleAmount: 500000,
  categorySeverityPointsCap: 8,
  disputedReportPenaltyPerReport: 3,
  disputedReportPenaltyCap: 10,
  rejectedReportPenaltyPerReport: 2,
  rejectedReportPenaltyCap: 10,
};

async function getWeights() {
  try {
    return await getSetting('risk_engine_weights');
  } catch {
    return FALLBACK_WEIGHTS;
  }
}

function scoreToLevel(score) {
  if (score <= 20) return RISK_LEVEL.LOW;
  if (score <= 40) return RISK_LEVEL.MODERATE;
  if (score <= 60) return RISK_LEVEL.SUSPICIOUS;
  if (score <= 80) return RISK_LEVEL.HIGH;
  return RISK_LEVEL.CRITICAL;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function recencyMultiplier(reportDate) {
  const daysAgo = (Date.now() - new Date(reportDate).getTime()) / (1000 * 60 * 60 * 24);
  if (daysAgo <= 7) return 1;
  if (daysAgo >= 180) return 0.1;
  return 1 - (daysAgo - 7) * (0.9 / (180 - 7));
}

async function calculateRisk(identifierId) {
  const identifier = await Identifier.findById(identifierId);
  if (!identifier) throw new NotFoundError('Identifier not found');

  const w = await getWeights();

  const reports = await Report.find({ identifierId }).populate('category', 'severityWeight name');

  const verifiedReports = reports.filter((r) => r.status === REPORT_STATUS.VERIFIED);
  const pendingReports = reports.filter((r) => r.status === REPORT_STATUS.PENDING || r.status === REPORT_STATUS.UNDER_REVIEW);
  const disputedReports = reports.filter((r) => r.status === REPORT_STATUS.DISPUTED);
  const rejectedReports = reports.filter((r) => r.status === REPORT_STATUS.REJECTED);

  const factors = [];
  let score = 0;

  if (verifiedReports.length > 0) {
    const points = clamp(verifiedReports.length * w.verifiedReportPointsPerReport, 0, w.verifiedReportPointsCap);
    score += points;
    factors.push({ label: `${verifiedReports.length} verified report(s)`, weight: points });
  }

  if (pendingReports.length > 0) {
    const points = clamp(pendingReports.length * w.pendingReportPointsPerReport, 0, w.pendingReportPointsCap);
    score += points;
    factors.push({ label: `${pendingReports.length} pending/under-review report(s)`, weight: points });
  }

  const uniqueReporters = new Set(
    [...verifiedReports, ...pendingReports].map((r) => r.reporterId.toString())
  ).size;
  if (uniqueReporters > 1) {
    const points = clamp((uniqueReporters - 1) * w.uniqueReporterPointsEach, 0, w.uniqueReporterPointsCap);
    score += points;
    factors.push({ label: `${uniqueReporters} independent reporters`, weight: points });
  }

  const recentRelevant = [...verifiedReports, ...pendingReports];
  if (recentRelevant.length > 0) {
    const avgRecency =
      recentRelevant.reduce((sum, r) => sum + recencyMultiplier(r.incidentDate), 0) / recentRelevant.length;
    const points = Math.round(clamp(avgRecency * w.recencyPointsCap, 0, w.recencyPointsCap));
    if (points > 0) {
      score += points;
      factors.push({ label: 'Recent report activity', weight: points });
    }
  }

  const totalLoss = recentRelevant.reduce((sum, r) => sum + (r.amountLost || 0), 0);
  if (totalLoss > 0) {
    const points = clamp(Math.round((totalLoss / w.lossPointsFullScaleAmount) * w.lossPointsCap), 0, w.lossPointsCap);
    score += points;
    factors.push({ label: `Rs. ${totalLoss.toLocaleString()} total reported loss`, weight: points });
  }

  if (recentRelevant.length > 0) {
    const avgSeverity =
      recentRelevant.reduce((sum, r) => sum + (r.category?.severityWeight || 5), 0) / recentRelevant.length;
    const points = clamp(Math.round((avgSeverity / 10) * w.categorySeverityPointsCap), 0, w.categorySeverityPointsCap);
    if (points > 0) {
      score += points;
      const topCategory = recentRelevant[0]?.category?.name;
      factors.push({ label: `Category severity${topCategory ? ` (${topCategory})` : ''}`, weight: points });
    }
  }

  if (disputedReports.length > 0) {
    const points = clamp(disputedReports.length * w.disputedReportPenaltyPerReport, 0, w.disputedReportPenaltyCap);
    score -= points;
    factors.push({ label: `${disputedReports.length} disputed report(s)`, weight: -points });
  }

  if (rejectedReports.length > 0) {
    const points = clamp(rejectedReports.length * w.rejectedReportPenaltyPerReport, 0, w.rejectedReportPenaltyCap);
    score -= points;
    factors.push({ label: `${rejectedReports.length} rejected report(s)`, weight: -points });
  }

  score = clamp(Math.round(score), 0, 100);
  const level = scoreToLevel(score);

  await RiskScore.create({ identifierId, score, level, factors });

  identifier.currentRiskScore = score;
  identifier.riskLevel = level;
  identifier.verifiedReportCount = verifiedReports.length;
  await identifier.save();

  return { score, level, factors };
}

async function getRiskHistory(identifierId) {
  const identifier = await Identifier.findById(identifierId);
  if (!identifier) throw new NotFoundError('Identifier not found');

  return RiskScore.find({ identifierId }).sort({ calculatedAt: -1 }).limit(20);
}

module.exports = { calculateRisk, getRiskHistory, scoreToLevel };