import { z } from 'zod';

const requiredText = (message: string, max = 120) =>
  z.string().trim().min(1, message).max(max, 'El texto es demasiado largo');

export const personProfileSchema = z.object({
  firstName: requiredText('Escribe el nombre'),
  lastName: requiredText('Escribe el apellido'),
  documentType: z.enum(['CC', 'CE', 'PPT', 'PASSPORT'], {
    error: 'Elige el tipo de documento',
  }),
  documentNumber: z
    .string()
    .transform((value) => value.replace(/[\s.-]/g, '').toUpperCase())
    .pipe(
      z
        .string()
        .regex(/^[A-Z0-9]{4,20}$/, 'Escribe un número de documento válido'),
    ),
  address: requiredText('Escribe la dirección', 200),
  municipalityCode: z.string().regex(/^\d{5}$/, 'Elige la ciudad o municipio'),
});
export type PersonProfileDto = z.infer<typeof personProfileSchema>;

export const kycSchema = z.object({
  status: z.enum(['none', 'pending', 'approved', 'rejected', 'expired']),
  providerId: z.string().max(200).nullish(),
  expiresAt: z.iso.datetime({ offset: true }).nullish().catch(null),
});
export type KycDto = z.infer<typeof kycSchema>;

export const quizSchema = z.object({
  quizId: z.string().min(1).max(60),
  answers: z.record(z.string().max(60), z.string().max(60)),
});
export type QuizDto = z.infer<typeof quizSchema>;

export const quizResultSchema = z.object({
  passed: z.boolean(),
  wrongQuestionIds: z.array(z.string()),
});
