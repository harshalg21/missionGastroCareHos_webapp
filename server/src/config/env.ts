import crypto from 'crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const PLACEHOLDER_SECRETS = new Set([
  'replace-with-a-strong-32-plus-character-random-secret-key',
  'replace-with-another-strong-random-hmac-secret',
  'change-this-in-production-to-a-long-random-secret',
  'dev-jwt-secret-change-in-production'
]);

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(5000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(16).optional(),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+(ms|s|m|h|d|w|y)$/i, 'JWT_EXPIRES_IN must include a unit such as "2h" or "7d"')
    .refine((val) => !/^0+(ms|s|m|h|d|w|y)$/i.test(val), 'JWT_EXPIRES_IN must be greater than zero')
    .default('2h'),
  LEAD_HMAC_SECRET: z.string().min(16).optional(),
  GEMINI_API_KEY: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional()
});

const parsed = rawEnvSchema
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (!data.DATABASE_URL) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['DATABASE_URL'], message: 'DATABASE_URL is required in production' });
      }
      if (!data.JWT_SECRET || PLACEHOLDER_SECRETS.has(data.JWT_SECRET)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['JWT_SECRET'], message: 'Non-placeholder JWT_SECRET is required in production' });
      }
      if (!data.LEAD_HMAC_SECRET || PLACEHOLDER_SECRETS.has(data.LEAD_HMAC_SECRET)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['LEAD_HMAC_SECRET'], message: 'Non-placeholder LEAD_HMAC_SECRET is required in production' });
      }
    }
  })
  .safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid server environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (!parsed.data.DATABASE_URL) {
  console.warn('[env] DATABASE_URL is not set. Database endpoints will remain unavailable until configured.');
}

// Generate ephemeral random secrets in non-production environments if omitted (never ship static secrets)
export const env = {
  ...parsed.data,
  JWT_SECRET: parsed.data.JWT_SECRET ?? crypto.randomBytes(32).toString('hex'),
  LEAD_HMAC_SECRET: parsed.data.LEAD_HMAC_SECRET ?? crypto.randomBytes(32).toString('hex')
};
