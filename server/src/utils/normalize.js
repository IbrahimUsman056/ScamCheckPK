/**
 * Per-identifier-type normalization. Goal: any equivalent representation
 * a user might type (different phone formats, casing, whitespace, etc.)
 * collapses to one canonical string before hashing/lookup.
 */

function normalizePhone(raw) {
  // Strip everything except digits, then normalize to +92XXXXXXXXXX
  let digits = raw.replace(/\D/g, '');

  if (digits.startsWith('0092')) digits = digits.slice(2);
  if (digits.startsWith('92')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.slice(1);

  // Now digits should be 10 digits starting with 3 (e.g. 3001234567)
  if (!/^3\d{9}$/.test(digits)) {
    return null; // invalid Pakistani mobile format
  }

  return `+92${digits}`;
}

function normalizeEmail(raw) {
  return raw.trim().toLowerCase();
}

function normalizeWebsite(raw) {
  let value = raw.trim().toLowerCase();
  value = value.replace(/^https?:\/\//, '');
  value = value.replace(/^www\./, '');
  value = value.replace(/\/+$/, ''); // trailing slash
  return value;
}

function normalizeGeneric(raw) {
  // Bank account, Easypaisa, JazzCash, social username, txn ID —
  // strip whitespace/dashes, lowercase for case-insensitive matching.
  return raw.trim().replace(/[\s-]/g, '').toLowerCase();
}

const NORMALIZERS = {
  phone: normalizePhone,
  email: normalizeEmail,
  website: normalizeWebsite,
  bank: normalizeGeneric,
  easypaisa: normalizePhone, // Easypaisa accounts are phone-number based
  jazzcash: normalizePhone, // JazzCash accounts are phone-number based
  social: normalizeGeneric,
  txn: normalizeGeneric,
};

function normalizeIdentifier(type, rawValue) {
  const fn = NORMALIZERS[type];
  if (!fn) return null;
  return fn(rawValue);
}

module.exports = { normalizeIdentifier };