const { z } = require('zod');
const { IDENTIFIER_TYPES } = require('./search.validator');

const createReportSchema = z.object({
  identifierType: z.enum(IDENTIFIER_TYPES),
  identifierValue: z.string().trim().min(1, 'Identifier value is required').max(200),
  category: z.string().min(1, 'Category is required'), // Category ObjectId
  amountLost: z.number().min(0).default(0),
  currency: z.string().trim().default('PKR'),
  incidentDate: z.coerce.date({ errorMap: () => ({ message: 'Valid incident date is required' }) }),
  platform: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().min(20, 'Please describe what happened (min 20 characters)').max(3000),
  city: z.string().trim().max(100).optional().default(''),
  referenceId: z.string().trim().max(100).optional().default(''),
});

const updateReportSchema = z.object({
  category: z.string().min(1).optional(),
  amountLost: z.number().min(0).optional(),
  incidentDate: z.coerce.date().optional(),
  platform: z.string().trim().max(100).optional(),
  description: z.string().trim().min(20).max(3000).optional(),
  city: z.string().trim().max(100).optional(),
  referenceId: z.string().trim().max(100).optional(),
});

module.exports = { createReportSchema, updateReportSchema };