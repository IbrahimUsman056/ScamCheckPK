/**
 * AIAnalysisService — the single, pluggable entrypoint for description
 * analysis. Rule-based (keyword/pattern matching) today; the interface
 * (analyzeDescription(text) -> {indicators, suggestedCategory, confidence})
 * is stable so a real ML/LLM classifier can replace the internals later
 * without any caller needing to change.
 *
 * IMPORTANT — per spec: output is advisory only. It must never be used to
 * automatically accuse anyone, automatically change a report's status, or
 * automatically alter a risk score. It is shown to the reporter as a
 * writing aid before submission, nothing more.
 */

const INDICATOR_PATTERNS = [
  {
    label: 'Urgency / time pressure',
    pattern: /\b(hurry|urgent|right now|limited time|act fast|today only|last chance)\b/i,
  },
  {
    label: 'Advance payment request',
    pattern: /\b(advance payment|pay first|send money first|deposit first|booking fee|advance amount)\b/i,
  },
  {
    label: 'Guaranteed / unrealistic returns',
    pattern: /\b(guaranteed return|double your money|guaranteed profit|risk[- ]free investment|100% guaranteed)\b/i,
  },
  {
    label: 'Pressure tactics',
    pattern: /\b(many people are interested|other buyers waiting|offer expires|won't last|last unit)\b/i,
  },
  {
    label: 'Impersonation language',
    pattern: /\b(official representative|bank official|calling from|verify your account|suspend your account)\b/i,
  },
  {
    label: 'Untraceable payment method requested',
    pattern: /\b(easypaisa only|jazzcash only|no cash on delivery|wire transfer only|gift card)\b/i,
  },
  {
    label: 'Contact moved off-platform',
    pattern: /\b(whatsapp me|contact me directly|message me on|call this number instead)\b/i,
  },
];

const CATEGORY_KEYWORDS = [
  { category: 'Investment Scam', pattern: /\b(invest|investment|returns|profit|trading|forex|crypto)\b/i },
  { category: 'Job Scam', pattern: /\b(job offer|hiring|salary|work from home|recruitment)\b/i },
  { category: 'Marketplace Scam', pattern: /\b(marketplace|selling|buyer|seller|listing|olx|daraz)\b/i },
  { category: 'Romance Scam', pattern: /\b(relationship|dating|girlfriend|boyfriend|love|met online)\b/i },
  { category: 'Phishing', pattern: /\b(verify your account|click this link|suspicious login|reset your password)\b/i },
  { category: 'Rental Scam', pattern: /\b(rent|rental|apartment|landlord|deposit for the flat)\b/i },
];

function analyzeDescription(text) {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return { indicators: [], suggestedCategory: null, confidence: 0 };
  }

  const indicators = INDICATOR_PATTERNS.filter((p) => p.pattern.test(text)).map((p) => p.label);

  let suggestedCategory = null;
  let confidence = 0;
  for (const { category, pattern } of CATEGORY_KEYWORDS) {
    if (pattern.test(text)) {
      suggestedCategory = category;
      confidence = 65; // static placeholder confidence for the rule-based v1 engine
      break;
    }
  }

  // Confidence nudges up slightly with more indicators present — still a
  // rough heuristic, not a real probability, and always presented as such.
  if (indicators.length >= 3) confidence = Math.min(confidence + 20, 90);
  else if (indicators.length >= 1) confidence = Math.min(confidence + 10, 80);

  return { indicators, suggestedCategory, confidence };
}

module.exports = { analyzeDescription };