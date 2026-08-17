const { z } = require('zod');

const analyzeDescriptionSchema = z.object({
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
});

module.exports = { analyzeDescriptionSchema };