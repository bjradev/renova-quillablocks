export type CampaignSortOption = "featured" | "recent" | "near-goal";

export type CampaignStatus = "active" | "awaiting_evidence" | "completed";

export interface CampaignInstitution {
  name: string;
  initials: string;
  avatarColor: "lime" | "blue" | "neutral" | "pink";
  verifiedAt: string;
}

export interface CampaignMoneyItem {
  id: string;
  title: string;
  amountCop: number;
}

export interface CampaignDeliverable {
  id: string;
  title: string;
}

export interface CampaignEvidence {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
}

export interface Campaign {
  id: string;
  institutionId: string;
  title: string;
  summary: string;
  location: string;
  impactHighlight: string;
  impactMilestones: string[];
  imageUrl: string;
  imageAlt: string;
  raisedCop: number;
  goalCop: number;
  donorsCount: number;
  daysLeft: number;
  createdAt: string;
  featured?: boolean;
  institution: CampaignInstitution;
  budgetItems: CampaignMoneyItem[];
  deliverables: CampaignDeliverable[];
  paymentMilestones: CampaignMoneyItem[];
  status: CampaignStatus;
  evidence: CampaignEvidence[];
}

export interface CampaignDraft {
  title: string;
  summary: string;
  location: string;
  impactHighlight: string;
  imageUrl: string;
  daysLeft: number;
  goalCop: number;
  budgetItems: Array<{ title: string; amountCop: number }>;
  deliverables: string[];
  paymentMilestones: Array<{ title: string; amountCop: number }>;
}

export const CAMPAIGN_STATUS_LABEL: Record<CampaignStatus, string> = {
  active: "Activa",
  awaiting_evidence: "Evidencia pendiente",
  completed: "Completada",
};

export const DONATION_PRESETS_COP = [20_000, 50_000, 100_000, 250_000] as const;

export const DEFAULT_CAMPAIGN_IMAGE =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80";

export function getFundingPercentage(raisedCop: number, goalCop: number): number {
  if (goalCop <= 0) return 0;
  return Math.min(100, Math.round((raisedCop / goalCop) * 100));
}

export function formatCurrencyCop(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactCurrencyCop(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}

export function sumAmountCop(items: Array<{ amountCop: number }>): number {
  return items.reduce((sum, item) => sum + item.amountCop, 0);
}

export function canDonateToCampaign(campaign: Campaign): boolean {
  return campaign.status === "active" && campaign.daysLeft > 0;
}

export function parseCopInput(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
}

export function validateCampaignDraft(draft: CampaignDraft): string | null {
  if (!draft.title.trim()) return "El título del proyecto es obligatorio.";
  if (!draft.summary.trim()) return "La descripción del proyecto es obligatoria.";
  if (!draft.location.trim()) return "La ubicación es obligatoria.";
  if (!draft.impactHighlight.trim()) {
    return "El impacto esperado es obligatorio.";
  }
  if (!Number.isFinite(draft.daysLeft) || draft.daysLeft < 1) {
    return "La campaña necesita al menos 1 día de recaudo.";
  }
  if (!Number.isFinite(draft.goalCop) || draft.goalCop <= 0) {
    return "La meta de recaudo debe ser mayor a cero.";
  }

  const budgetItems = draft.budgetItems.filter(
    (item) => item.title.trim() && item.amountCop > 0,
  );
  if (budgetItems.length === 0) {
    return "Carga un presupuesto claro, con concepto y monto, para crear la campaña.";
  }
  if (sumAmountCop(budgetItems) !== draft.goalCop) {
    return "El presupuesto debe sumar exactamente la meta de recaudo.";
  }

  const deliverables = draft.deliverables.map((item) => item.trim()).filter(Boolean);
  if (deliverables.length === 0) {
    return "Agrega al menos un entregable.";
  }

  const milestones = draft.paymentMilestones.filter(
    (item) => item.title.trim() && item.amountCop > 0,
  );
  if (milestones.length === 0) {
    return "Define los hitos de pago de la campaña.";
  }
  if (sumAmountCop(milestones) !== draft.goalCop) {
    return "Los hitos de pago deben sumar exactamente la meta de recaudo.";
  }

  return null;
}

export function campaignStatusColor(
  status: CampaignStatus,
): "lime" | "yellow" | "gray" {
  if (status === "active") return "lime";
  if (status === "awaiting_evidence") return "yellow";
  return "gray";
}

export function money(
  prefix: string,
  rows: Array<[string, number]>,
): CampaignMoneyItem[] {
  return rows.map(([title, amountCop], index) => ({
    id: `${prefix}-${index + 1}`,
    title,
    amountCop,
  }));
}

export function deliverables(
  prefix: string,
  titles: string[],
): CampaignDeliverable[] {
  return titles.map((title, index) => ({
    id: `${prefix}-${index + 1}`,
    title,
  }));
}
