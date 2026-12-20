import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  FRONTEND_URL: z.url(),
  SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z.string().min(1),
  POLLAR_SECRET_KEY: z.string().startsWith('sec_testnet_'),
});

export type Env = z.infer<typeof envSchema>;

/** El reto exige testnet. */
export const STELLAR_NETWORK = 'testnet';
