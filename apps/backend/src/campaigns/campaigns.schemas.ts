import { z } from 'zod';

const text = (max: number) =>
  z.string().trim().max(max, 'Uno de los textos es demasiado largo');
const money = z.number().int().min(0).max(100_000_000_000);
const moneyItems = z
  .array(z.object({ title: text(160), amountCop: money }))
  .max(50);
const fileIds = z.array(z.uuid()).max(20, 'Puedes subir hasta 20 archivos');

/**
 * Un borrador admite campos vacíos: la base exige todo al enviarlo.
 * La meta no llega aquí: la base la calcula con la suma del presupuesto.
 */
export const campaignDraftSchema = z.object({
  title: text(160),
  summary: text(4000),
  departmentCode: z.union([z.literal(''), z.string().regex(/^\d{2}$/)]),
  municipalityCode: z.union([z.literal(''), z.string().regex(/^\d{5}$/)]),
  address: text(200),
  imageUrl: z.union([z.literal(''), z.url()]),
  daysLeft: z
    .number()
    .int()
    .min(1, 'La campaña necesita al menos 1 día')
    .max(365, 'La campaña puede durar hasta 365 días'),
  budgetItems: moneyItems,
  paymentMilestones: moneyItems,
  documentIds: fileIds,
  wizardStep: z.enum(['project', 'money', 'results', 'review']),
});
export type CampaignDraftDto = z.infer<typeof campaignDraftSchema>;

export const reviewResponseSchema = z.object({
  message: z.string().trim().min(1, 'Escribe una respuesta').max(600),
  fileIds,
});
export type ReviewResponseDto = z.infer<typeof reviewResponseSchema>;

export const evidenceSchema = z.object({
  message: text(600),
  fileIds: fileIds.min(1, 'Sube al menos un archivo de evidencia'),
});
export type EvidenceDto = z.infer<typeof evidenceSchema>;

export const escrowPlanSchema = z.object({
  escrowId: z.uuid(),
  title: z.string(),
  signer: z.string(),
  serviceProvider: z.string(),
  approver: z.string(),
  releaseSigner: z.string(),
  disputeResolver: z.string(),
  platform: z.string(),
  assetIssuer: z.string(),
  milestones: z.array(
    z.object({
      title: z.string(),
      amountUsdc: z.number(),
      receiver: z.string(),
    }),
  ),
  pendingTransactionId: z.uuid().nullable(),
});

export const evidenceProofSchema = z.object({
  escrowId: z.uuid(),
  contractId: z.string(),
  signer: z.string(),
  onchainIndex: z.number(),
  fingerprint: z.string(),
});
