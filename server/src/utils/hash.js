const crypto = require('crypto');

/**
 * SHA-256 hash used for identifier matching. We hash the *normalized*
 * value so equivalent representations (different phone formats, etc.)
 * always hash to the same value and can be looked up without storing
 * or exposing the raw sensitive value in a searchable index.
 */
function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

module.exports = { sha256 };