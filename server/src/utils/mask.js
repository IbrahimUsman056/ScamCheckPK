/**
 * Display-only masking. Applied ONLY when sending data to the client —
 * never used for storage or matching. Never derive the normalized/hashed
 * value from this; it's one-way for display purposes only.
 */
function maskIdentifier(type, normalizedValue) {
  if (!normalizedValue) return '';

  switch (type) {
    case 'phone':
    case 'easypaisa':
    case 'jazzcash': {
      // +923001234567 -> 0300****567
      const digits = normalizedValue.replace('+92', '0');
      return `${digits.slice(0, 4)}****${digits.slice(-3)}`;
    }
    case 'email': {
      const [local, domain] = normalizedValue.split('@');
      if (!domain) return '****';
      const visible = local.slice(0, 2);
      return `${visible}${'*'.repeat(Math.max(local.length - 2, 3))}@${domain}`;
    }
    case 'bank': {
      return `${'*'.repeat(Math.max(normalizedValue.length - 4, 4))}${normalizedValue.slice(-4)}`;
    }
    case 'website':
      return normalizedValue; // websites are already public, no masking needed
    case 'social':
    case 'txn':
    default: {
      if (normalizedValue.length <= 4) return '*'.repeat(normalizedValue.length);
      return `${normalizedValue.slice(0, 2)}${'*'.repeat(normalizedValue.length - 4)}${normalizedValue.slice(-2)}`;
    }
  }
}

module.exports = { maskIdentifier };