import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  FRONTEND_URL: z.url(),
  SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z.string().min(1),
  POLLAR_SECRET_KEY: z.string().startsWith('sec_testnet_'),
  TRUSTLESS_WORK_API_KEY: z.string().min(1),
  /** Exige el KYC aprobado para pedir el Sello Renova. */
  KYC_REQUIRED: z.stringbool().default(true),
  /** Cuenta de Instagram de la demostración. Sin ellas, publicar queda desactivado. */
  IG_TOKEN: z.string().min(1).optional(),
  IG_ID: z
    .string()
    .regex(/^\d+$/, 'IG_ID es el número de la cuenta')
    .optional(),
  IG_API_VERSION: z
    .string()
    .regex(/^v\d+\.\d+$/)
    .default('v27.0'),
});

export type Env = z.infer<typeof envSchema>;

/** El reto exige testnet. */
export const STELLAR_NETWORK = 'testnet';

/** Tasa de la demostración. Queda fija en cada escrow al crearlo. */
export const COP_PER_USDC = 4000;
