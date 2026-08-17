import { z } from 'zod';

export const reportSchema = z.object({
  category: z.string().min(1, 'Please select a category'),
  amountLost: z.coerce.number().min(0, 'Amount cannot be negative'),
  currency: z.string().default('PKR'),
  incidentDate: z.string().min(1, 'Incident date is required'),
  platform: z.string().trim().max(100).optional(),
  description: z
    .string()
    .trim()
    .min(20, 'Please describe what happened (min 20 characters)')
    .max(3000),
  city: z.string().trim().max(100).optional(),
  referenceId: z.string().trim().max(100).optional(),
});