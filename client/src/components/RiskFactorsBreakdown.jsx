export default function RiskFactorsBreakdown({ factors }) {
  if (!factors || factors.length === 0) {
    return null;
  }

  return (
    <div className="border-t pt-4">
      <p className="text-sm font-medium text-slate-700 mb-2">Risk Factors</p>
      <ul className="space-y-1.5">
        {factors.map((factor, i) => {
          const isPositive = factor.weight >= 0;
          return (
            <li key={i} className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{factor.label}</span>
              <span className={isPositive ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                {isPositive ? '+' : ''}
                {factor.weight}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-slate-400 mt-3">
        Risk score is based on available reports and platform signals. Reports are community
        submitted and may contain inaccurate information.
      </p>
    </div>
  );
}