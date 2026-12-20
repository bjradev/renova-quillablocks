import { z } from 'zod';

const notes = z.string().trim().max(600, 'El texto es demasiado largo');

export const sealReviewSchema = z.discriminatedUnion('decision', [
  z.object({ decision: z.literal('approved') }),
  z.object({
    decision: z.literal('changes_requested'),
    notes: notes.min(1, 'Escribe qué debe corregir la organización'),
  }),
]);
export type SealReviewDto = z.infer<typeof sealReviewSchema>;

export const campaignReviewSchema = z.object({
  decision: z.enum(['changes_requested', 'rejected']),
  reason: z.string().trim().min(1, 'Escribe el motivo').max(160),
  details: notes,
});
export type CampaignReviewDto = z.infer<typeof campaignReviewSchema>;

export const evidenceChangesSchema = z.object({
  notes: notes.min(1, 'Escribe qué debe corregir la organización'),
});
export type EvidenceChangesDto = z.infer<typeof evidenceChangesSchema>;

export const visibilitySchema = z.object({ isPublic: z.boolean() });
export type VisibilityDto = z.infer<typeof visibilitySchema>;

const reason = z.string().trim().max(600, 'El texto es demasiado largo');

/** Quitar algo exige un motivo; devolverlo, no. */
export const sealStateSchema = z.discriminatedUnion('active', [
  z.object({ active: z.literal(true) }),
  z.object({
    active: z.literal(false),
    reason: reason.min(1, 'Escribe el motivo'),
  }),
]);
export type SealStateDto = z.infer<typeof sealStateSchema>;

export const suspensionSchema = z.discriminatedUnion('suspended', [
  z.object({ suspended: z.literal(false) }),
  z.object({
    suspended: z.literal(true),
    reason: reason.min(1, 'Escribe el motivo'),
  }),
]);
export type SuspensionDto = z.infer<typeof suspensionSchema>;

export const milestonePaymentSchema = z.object({
  kind: z.enum(['approve', 'release']),
  escrowId: z.uuid(),
  contractId: z.string(),
  milestoneId: z.uuid(),
  onchainIndex: z.number(),
  signer: z.string(),
  pendingTransactionId: z.uuid().nullable(),
});
