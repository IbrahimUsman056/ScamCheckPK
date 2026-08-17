const { z } = require('zod');

const IDENTIFIER_TYPES = [
  'phone',
  'bank',
  'easypaisa',
  'jazzcash',
  'email',
  'website',
  'social',
  'txn',
];

const searchQuerySchema = z.object({
  type: z.enum(IDENTIFIER_TYPES, { errorMap: () => ({ message: 'Invalid identifier type' }) }),
  value: z.string().trim().min(1, 'Search value is required').max(200),
});

module.exports = { searchQuerySchema, IDENTIFIER_TYPES };