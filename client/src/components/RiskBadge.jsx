const RISK_STYLES = {
  LOW: 'bg-risk-low/10 text-risk-low border-risk-low',
  MODERATE: 'bg-risk-moderate/10 text-risk-moderate border-risk-moderate',
  SUSPICIOUS: 'bg-risk-suspicious/10 text-risk-suspicious border-risk-suspicious',
  HIGH: 'bg-risk-high/10 text-risk-high border-risk-high',
  CRITICAL: 'bg-risk-critical/10 text-risk-critical border-risk-critical',
};

export default function RiskBadge({ level, score }) {
  const style = RISK_STYLES[level] || RISK_STYLES.LOW;

  return (
    <div className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-semibold ${style}`}>
      <span>{level} RISK</span>
      <span className="text-sm opacity-70">{score}/100</span>
    </div>
  );
}