import { z } from 'zod';

export const donationSchema = z.object({
  amountCop: z
    .number('Escribe un monto válido')
    .int('El monto va en pesos, sin decimales')
    .min(1000, 'El aporte mínimo es de $1.000')
    .max(100_000_000_000),
});

export type DonationDto = z.infer<typeof donationSchema>;

export const certificateSchema = z.object({
  holderName: z
    .string()
    .trim()
    .min(1, 'Escribe el nombre del titular')
    .max(160, 'El nombre es demasiado largo'),
  documentType: z.enum(
    ['CC', 'CE', 'NIT', 'PPT', 'PASSPORT'],
    'Elige el tipo de documento',
  ),
  documentNumber: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z-]{4,20}$/, 'Escribe un número de documento válido'),
});
export type CertificateDto = z.infer<typeof certificateSchema>;
