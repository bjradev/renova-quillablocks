import { z } from 'zod';

const optionalText = z
  .string()
  .trim()
  .max(200)
  .transform((value) => value || null)
  .nullish()
  .transform((value) => value ?? null);

export const registerInstitutionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresa el nombre de la fundación u organización')
    .max(160, 'El nombre es demasiado largo'),
  contactEmail: z.email('Ingresa un correo válido').toLowerCase(),
  phoneCountry: z.string().regex(/^[A-Z]{2}$/, 'Selecciona un país'),
  phoneNumber: z
    .string()
    .transform((value) => value.replace(/\D/g, ''))
    .pipe(
      z.string().regex(/^\d{6,15}$/, 'Ingresa un número de contacto válido'),
    ),
  instagram: optionalText,
  website: z
    .union([z.literal(''), z.httpUrl('Ingresa un sitio web válido')])
    .nullish()
    .transform((value) => value || null),
});

export type RegisterInstitutionDto = z.infer<typeof registerInstitutionSchema>;

/** Lo que devuelve la función get_user_session de la base de datos. */
export const sessionSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  displayName: z.string().nullable(),
  disabled: z.boolean(),
  wallet: z
    .object({
      address: z.string(),
      network: z.enum(['testnet', 'mainnet']),
      custody: z.enum(['internal', 'smart', 'external']),
    })
    .nullable(),
  profile: z
    .object({
      firstName: z.string(),
      lastName: z.string(),
      documentType: z.string(),
      documentNumber: z.string(),
      address: z.string(),
      city: z.string(),
      municipalityCode: z.string(),
      departmentCode: z.string(),
      kycStatus: z.enum(['none', 'pending', 'approved', 'rejected', 'expired']),
    })
    .nullable(),
  isSuperAdmin: z.boolean(),
  permissions: z.array(z.string()),
  institution: z
    .object({
      id: z.uuid(),
      slug: z.string(),
      name: z.string(),
      contactEmail: z.string(),
      avatarColor: z.enum(['lime', 'blue', 'neutral', 'pink']),
      memberRole: z.enum(['owner', 'member']),
      status: z.enum([
        'pending',
        'in_review',
        'changes_requested',
        'approved',
        'rejected',
        'revoked',
      ]),
      sealIssuedAt: z.string().nullable(),
      financePassed: z.boolean(),
      trainingCompleted: z.boolean(),
      sealSubmitted: z.boolean(),
      reviewNotes: z.string().nullable(),
      watchedVideoIds: z.array(z.string()),
    })
    .nullable(),
});

export type Session = z.infer<typeof sessionSchema> & { kycRequired: boolean };
