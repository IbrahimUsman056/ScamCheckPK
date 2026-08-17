const REPORT_STATUS = Object.freeze({
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  DISPUTED: 'disputed',
  RESOLVED: 'resolved',
});

const REPORT_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
});

const RISK_LEVEL = Object.freeze({
  LOW: 'LOW',
  MODERATE: 'MODERATE',
  SUSPICIOUS: 'SUSPICIOUS',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
});

const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BANNED: 'banned',
});

module.exports = { REPORT_STATUS, REPORT_PRIORITY, RISK_LEVEL, USER_STATUS };