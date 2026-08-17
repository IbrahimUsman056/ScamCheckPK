const bcrypt = require('bcrypt');

const SALT_ROUNDS = 12;

// Min 8 chars, at least one letter and one number — kept reasonable, not
// overly strict, since this is a public-facing consumer signup flow.
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

function isStrongPassword(password) {
  return typeof password === 'string' && PASSWORD_REGEX.test(password);
}

async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

async function verifyPassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

module.exports = { isStrongPassword, hashPassword, verifyPassword };