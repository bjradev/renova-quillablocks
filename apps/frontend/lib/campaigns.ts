export type CampaignSortOption = "featured" | "recent" | "near-goal";

export type CampaignStatus =
  | "draft"
  | "in_review"
  | "changes_requested"
  | "active"
  | "awaiting_evidence"
  | "completed"
  | "rejected"
  | "cancelled";

export type CampaignDocumentKind =
  | "budget_support"
  | "additional_document"
  | "appeal_support";

export type CampaignWizardStepId =
  | "project"
  | "money"
  | "results"
  | "documents"
  | "review";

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
  previewUrl?: string;
}

export interface CampaignDocument {
  id: string;
  kind: CampaignDocumentKind;
  name: string;
  size: number;
  uploadedAt: string;
}

export interface CampaignReviewIssue {
  id: string;
  label: string;
  detail: string;
  resolved?: boolean;
}

export interface CampaignReviewResponse {
  id: string;
  kind: "appeal" | "documentation_response";
  message: string;
  documents: CampaignDocument[];
  submittedAt: string;
}

export interface CampaignReviewDecision {
  reason: string;
  details: string;
  decidedAt: string;
  reviewerName?: string;
  previousStatus?: CampaignStatus;
  missingItems?: CampaignReviewIssue[];
  responses?: CampaignReviewResponse[];
}

export interface Campaign {
  id: string;
  institutionId: string;
  title: string;
  summary: string;
  location: string;
  department?: string;
  sector?: string;
  address?: string;
  activityDate?: string;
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
  supportingDocuments: CampaignDocument[];
  reviewDecision?: CampaignReviewDecision;
  wizardStep?: CampaignWizardStepId;
}

export interface CampaignDraftDocument {
  kind: CampaignDocumentKind;
  name: string;
  size: number;
}

export interface CampaignDraft {
  title: string;
  summary: string;
  department: string;
  sector: string;
  address: string;
  activityDate: string;
  impactHighlight: string;
  imageUrl: string;
  daysLeft: number;
  goalCop: number;
  budgetItems: Array<{ title: string; amountCop: number }>;
  deliverables: string[];
  paymentMilestones: Array<{ title: string; amountCop: number }>;
  supportingDocuments: CampaignDraftDocument[];
}

export const CAMPAIGN_STATUS_LABEL: Record<CampaignStatus, string> = {
  draft: "Borrador",
  in_review: "En revisión",
  changes_requested: "Falta documentación",
  active: "Activa",
  awaiting_evidence: "Evidencia pendiente",
  completed: "Completada",
  rejected: "Rechazada",
  cancelled: "Cancelada",
};

export const CAMPAIGN_DOCUMENT_KIND_LABEL: Record<CampaignDocumentKind, string> =
  {
    budget_support: "Cotizaciones o facturas del presupuesto",
    additional_document: "Documentación adicional",
    appeal_support: "Soporte de apelación",
  };

export const CAMPAIGN_WIZARD_STEPS: Array<{
  id: CampaignWizardStepId;
  title: string;
  description: string;
}> = [
  {
    id: "project",
    title: "Tu proyecto",
    description: "Cuéntanos qué van a hacer, dónde y a quién ayudan.",
  },
  {
    id: "money",
    title: "El dinero",
    description: "Di cuánto necesitan y en qué se va a usar cada peso.",
  },
  {
    id: "results",
    title: "Resultados y pagos",
    description: "Explica qué van a lograr y en qué momentos se entrega el dinero.",
  },
  {
    id: "documents",
    title: "Documentos",
    description: "Sube las cotizaciones o facturas que respaldan el presupuesto.",
  },
  {
    id: "review",
    title: "Revisar y enviar",
    description: "Mira el resumen y envíalo al equipo de Renova.",
  },
];

export const DONATION_PRESETS_COP = [20_000, 50_000, 100_000, 250_000] as const;

export const DEFAULT_CAMPAIGN_IMAGE =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80";

const EMPTY_MONEY = { title: "", amountCop: 0 };

export function emptyCampaignDraft(): CampaignDraft {
  return {
    title: "",
    summary: "",
    department: "",
    sector: "",
    address: "",
    activityDate: "",
    impactHighlight: "",
    imageUrl: "",
    daysLeft: 30,
    goalCop: 0,
    budgetItems: [{ ...EMPTY_MONEY }, { ...EMPTY_MONEY }],
    deliverables: [""],
    paymentMilestones: [
      { title: "Arranque", amountCop: 0 },
      { title: "Avance", amountCop: 0 },
      { title: "Cierre", amountCop: 0 },
    ],
    supportingDocuments: [],
  };
}

export function campaignToDraft(campaign: Campaign): CampaignDraft {
  return {
    title: campaign.title === "Campaña sin título" ? "" : campaign.title,
    summary: campaign.summary,
    department: campaign.department ?? "",
    sector: campaign.sector ?? "",
    address:
      campaign.address ??
      (campaign.department || campaign.sector ? "" : campaign.location),
    activityDate: campaign.activityDate ?? "",
    impactHighlight: campaign.impactHighlight,
    imageUrl:
      campaign.imageUrl === DEFAULT_CAMPAIGN_IMAGE ? "" : campaign.imageUrl,
    daysLeft: campaign.daysLeft,
    goalCop: campaign.goalCop,
    budgetItems:
      campaign.budgetItems.length > 0
        ? campaign.budgetItems.map((item) => ({
            title: item.title,
            amountCop: item.amountCop,
          }))
        : [{ ...EMPTY_MONEY }, { ...EMPTY_MONEY }],
    deliverables:
      campaign.deliverables.length > 0
        ? campaign.deliverables.map((item) => item.title)
        : [""],
    paymentMilestones:
      campaign.paymentMilestones.length > 0
        ? campaign.paymentMilestones.map((item) => ({
            title: item.title,
            amountCop: item.amountCop,
          }))
        : emptyCampaignDraft().paymentMilestones,
    supportingDocuments: campaign.supportingDocuments
      .filter((item) => item.kind === "budget_support")
      .map((item) => ({
        kind: item.kind,
        name: item.name,
        size: item.size,
      })),
  };
}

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

export function isPublicCampaign(campaign: Campaign): boolean {
  return (
    campaign.status === "active" ||
    campaign.status === "awaiting_evidence" ||
    campaign.status === "completed"
  );
}

export function isActiveCampaign(campaign: Campaign): boolean {
  return campaign.status === "active";
}

export function isDonorVisibleCampaign(campaign: Campaign): boolean {
  if (campaign.status === "active" || campaign.status === "completed") {
    return true;
  }
  return campaign.status === "awaiting_evidence" && campaign.evidence.length > 0;
}

export function getCampaignRemainingCop(campaign: Campaign): number {
  return Math.max(0, campaign.goalCop - campaign.raisedCop);
}

export function validateDonationAmount(
  campaign: Campaign,
  amountCop: number,
): string | null {
  if (!Number.isFinite(amountCop) || amountCop <= 0) {
    return "El aporte debe ser mayor a cero.";
  }

  const remainingCop = getCampaignRemainingCop(campaign);
  if (remainingCop <= 0) {
    return "Esta campaña ya completó su meta presupuestada.";
  }

  if (amountCop > remainingCop) {
    const excessCop = amountCop - remainingCop;
    return `Solo faltan ${formatCurrencyCop(remainingCop)} para completar la meta. Ese excedente de ${formatCurrencyCop(excessCop)} no fue presupuestado ni solicitado.`;
  }

  return null;
}

export function canDonateToCampaign(campaign: Campaign): boolean {
  return (
    campaign.status === "active" &&
    campaign.daysLeft > 0 &&
    getCampaignRemainingCop(campaign) > 0
  );
}

export function parseCopInput(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
}

export function formatCampaignLocation(parts: {
  department: string;
  sector: string;
  address: string;
}): string {
  return [parts.address, parts.sector, parts.department]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

export function formatActivityDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function filledBudgetItems(draft: CampaignDraft) {
  return draft.budgetItems.filter(
    (item) => item.title.trim() && item.amountCop > 0,
  );
}

function filledMilestones(draft: CampaignDraft) {
  return draft.paymentMilestones.filter(
    (item) => item.title.trim() && item.amountCop > 0,
  );
}

export function validateCampaignStep(
  step: CampaignWizardStepId,
  draft: CampaignDraft,
): string | null {
  if (step === "project") {
    if (!draft.title.trim()) return "Escribe un nombre claro para el proyecto.";
    if (!draft.summary.trim()) {
      return "Cuéntanos qué hace la organización y qué van a lograr.";
    }
    if (!draft.department.trim()) {
      return "Elige el departamento donde se hará el trabajo.";
    }
    if (!draft.sector.trim()) {
      return "Indica el sector, barrio o vereda.";
    }
    if (!draft.address.trim()) {
      return "Escribe la dirección o un punto de referencia.";
    }
    if (draft.activityDate && !isIsoDate(draft.activityDate)) {
      return "La fecha de la actividad no es válida.";
    }
    if (!draft.impactHighlight.trim()) {
      return "Escribe el cambio que esperan lograr.";
    }
    return null;
  }

  if (step === "money") {
    if (!Number.isFinite(draft.goalCop) || draft.goalCop <= 0) {
      return "Escribe cuánto dinero necesitan reunir.";
    }
    if (!Number.isFinite(draft.daysLeft) || draft.daysLeft < 1) {
      return "La campaña necesita al menos 1 día para reunir el dinero.";
    }
    const budgetItems = filledBudgetItems(draft);
    if (budgetItems.length === 0) {
      return "Agrega en qué se va a usar el dinero, con un nombre y un monto.";
    }
    if (sumAmountCop(budgetItems) !== draft.goalCop) {
      return "La suma de esos usos debe ser igual al dinero que necesitan.";
    }
    return null;
  }

  if (step === "results") {
    const deliverables = draft.deliverables.map((item) => item.trim()).filter(Boolean);
    if (deliverables.length === 0) {
      return "Agrega al menos un resultado concreto del proyecto.";
    }
    const milestones = filledMilestones(draft);
    if (milestones.length === 0) {
      return "Indica en qué momentos se entregará el dinero.";
    }
    if (sumAmountCop(milestones) !== draft.goalCop) {
      return "Los momentos de pago deben sumar el mismo dinero de la meta.";
    }
    return null;
  }

  if (step === "documents") {
    const hasBudget = draft.supportingDocuments.some(
      (item) => item.kind === "budget_support",
    );
    if (!hasBudget) {
      return "Sube al menos una cotización o factura que respalde el presupuesto.";
    }
    return null;
  }

  return validateCampaignDraft(draft);
}

export function resumeCampaignStepIndex(
  draft: CampaignDraft,
  savedStep?: CampaignWizardStepId,
): number {
  const firstIncomplete = CAMPAIGN_WIZARD_STEPS.findIndex(
    (step) => step.id !== "review" && validateCampaignStep(step.id, draft),
  );
  const maxIndex =
    firstIncomplete === -1
      ? CAMPAIGN_WIZARD_STEPS.length - 1
      : firstIncomplete;
  const savedIndex = savedStep
    ? CAMPAIGN_WIZARD_STEPS.findIndex((step) => step.id === savedStep)
    : -1;
  if (savedIndex < 0) return maxIndex;
  return Math.min(savedIndex, maxIndex);
}

export function validateCampaignDraft(draft: CampaignDraft): string | null {
  return (
    validateCampaignStep("project", draft) ??
    validateCampaignStep("money", draft) ??
    validateCampaignStep("results", draft) ??
    validateCampaignStep("documents", draft)
  );
}

export function campaignStatusColor(
  status: CampaignStatus,
): "lime" | "yellow" | "gray" | "cyan" | "blue" | "orange" | "rose" | "neutral" {
  if (status === "active") return "lime";
  if (status === "awaiting_evidence") return "yellow";
  if (status === "changes_requested") return "orange";
  if (status === "in_review") return "cyan";
  if (status === "draft") return "blue";
  if (status === "rejected") return "rose";
  if (status === "cancelled") return "neutral";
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
