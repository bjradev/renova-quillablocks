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
  | "review";

export interface CampaignInstitution {
  slug: string;
  name: string;
  initials: string;
  avatarColor: "lime" | "blue" | "neutral" | "pink";
  /** Nulo cuando no tiene un Sello Renova vigente. */
  verifiedAt: string | null;
  /** Renova avisa que la suspendió por un tiempo. */
  suspended: boolean;
}

export interface CampaignMoneyItem {
  id: string;
  title: string;
  amountCop: number;
}

export type CampaignMilestoneStatus =
  | "pending"
  | "in_review"
  | "changes_requested"
  | "approved"
  | "released";

/** Un entregable y el pago que libera cuando Renova aprueba su evidencia. */
export interface CampaignPaymentMilestone extends CampaignMoneyItem {
  /** Monto fijado en el contrato. Nulo mientras no exista el fondo protegido. */
  amountUsdc: number | null;
  status: CampaignMilestoneStatus;
  /** Lo recaudado ya alcanza para pagar este hito. */
  isFunded: boolean;
  evidenceTxHash: string | null;
  releaseTxHash: string | null;
  releasedAt: string | null;
  reviewNotes: string | null;
}

/** Contrato de Trustless Work que guarda las donaciones de la campaña. */
export interface CampaignEscrow {
  contractId: string;
  network: "testnet" | "mainnet";
  copPerUsdc: number;
}

/** Donación confirmada en la red. No identifica a quien donó. */
export interface CampaignDonation {
  id: string;
  amountCop: number;
  amountUsdc: number;
  txHash: string;
  confirmedAt: string;
  /** Las de Renova sí se muestran con su nombre. */
  fromRenova: boolean;
}

export interface CampaignEvidence {
  id: string;
  milestoneId: string;
  name: string;
  size: number;
  uploadedAt: string;
  /** Huella del archivo: lo único que llega a la blockchain. */
  sha256?: string | null;
  mimeType?: string | null;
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
  departmentCode: string | null;
  municipalityCode: string | null;
  /** Dirección exacta: solo la ve la organización. */
  address: string | null;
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
  paymentMilestones: CampaignPaymentMilestone[];
  escrow: CampaignEscrow | null;
  donations: CampaignDonation[];
  status: CampaignStatus;
  evidence: CampaignEvidence[];
  supportingDocuments: CampaignDocument[];
  reviewDecision?: CampaignReviewDecision;
  wizardStep?: CampaignWizardStepId;
}

export interface CampaignDraftDocument {
  id: string;
  kind: CampaignDocumentKind;
  name: string;
  size: number;
}

export interface CampaignDraft {
  title: string;
  summary: string;
  departmentCode: string;
  municipalityCode: string;
  address: string;
  imageUrl: string;
  daysLeft: number;
  budgetItems: Array<{ title: string; amountCop: number }>;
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
    description: "Cuéntanos qué van a hacer, a quién ayuda y dónde.",
  },
  {
    id: "money",
    title: "El dinero",
    description:
      "Di en qué se va a usar cada peso y respáldalo con cotizaciones.",
  },
  {
    id: "results",
    title: "Entregables y pagos",
    description: "Di qué van a entregar y cuánto dinero libera cada entregable.",
  },
  {
    id: "review",
    title: "Revisar y enviar",
    description: "Mira el resumen y envíalo al equipo de Renova.",
  },
];

export const DONATION_PRESETS_COP = [20_000, 50_000, 100_000, 250_000] as const;

/** Estado de cada hito, con las mismas palabras para donantes y organizaciones. */
export function getMilestoneState(milestone: CampaignPaymentMilestone): {
  label: string;
  color: "lime" | "cyan" | "blue" | "orange" | "neutral";
} {
  if (milestone.status === "released") return { label: "Pagado", color: "lime" };
  if (milestone.status === "approved") return { label: "Aprobado", color: "lime" };
  if (milestone.status === "in_review") {
    return { label: "Evidencia en revisión", color: "blue" };
  }
  if (milestone.status === "changes_requested") {
    return { label: "Evidencia con ajustes", color: "orange" };
  }
  if (milestone.isFunded) return { label: "Dinero reunido", color: "cyan" };
  return { label: "Pendiente", color: "neutral" };
}

/** El aporte mínimo que acepta Renova. */
export const MIN_DONATION_COP = 1_000;

export const DEFAULT_CAMPAIGN_IMAGE =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80";

const EMPTY_MONEY = { title: "", amountCop: 0 };

export function emptyCampaignDraft(): CampaignDraft {
  return {
    title: "",
    summary: "",
    departmentCode: "",
    municipalityCode: "",
    address: "",
    imageUrl: "",
    daysLeft: 30,
    budgetItems: [{ ...EMPTY_MONEY }, { ...EMPTY_MONEY }],
    paymentMilestones: [{ ...EMPTY_MONEY }, { ...EMPTY_MONEY }],
    supportingDocuments: [],
  };
}

export function campaignToDraft(campaign: Campaign): CampaignDraft {
  return {
    title: campaign.title === "Campaña sin título" ? "" : campaign.title,
    summary: campaign.summary,
    departmentCode: campaign.departmentCode ?? "",
    municipalityCode: campaign.municipalityCode ?? "",
    address: campaign.address ?? "",
    imageUrl:
      campaign.imageUrl === DEFAULT_CAMPAIGN_IMAGE ? "" : campaign.imageUrl,
    daysLeft: campaign.daysLeft,
    budgetItems:
      campaign.budgetItems.length > 0
        ? campaign.budgetItems.map((item) => ({
            title: item.title,
            amountCop: item.amountCop,
          }))
        : [{ ...EMPTY_MONEY }, { ...EMPTY_MONEY }],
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
        id: item.id,
        kind: item.kind,
        name: item.name,
        size: item.size,
      })),
  };
}

/** Página pública de la organización. */
export function getInstitutionHref({ slug }: { slug: string }): string {
  return `/organizaciones/${slug}`;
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
  if (amountCop < MIN_DONATION_COP) {
    return `El aporte mínimo es de ${formatCurrencyCop(MIN_DONATION_COP)}.`;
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
    campaign.escrow !== null &&
    campaign.daysLeft > 0 &&
    getCampaignRemainingCop(campaign) > 0
  );
}

export function parseCopInput(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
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

/** Filas con algo escrito. Las vacías se ignoran. */
export function getFilledItems<T extends { title: string; amountCop: number }>(
  items: T[],
): T[] {
  return items.filter((item) => item.title.trim() || item.amountCop > 0);
}

function hasIncompleteItem(items: Array<{ title: string; amountCop: number }>) {
  return items.some((item) => !item.title.trim() || item.amountCop <= 0);
}

export function validateCampaignStep(
  step: CampaignWizardStepId,
  draft: CampaignDraft,
): string | null {
  if (step === "project") {
    if (!draft.title.trim()) return "Escribe un nombre claro para el proyecto.";
    if (!draft.summary.trim()) {
      return "Cuéntanos qué van a hacer y a quién ayuda el proyecto.";
    }
    if (!draft.departmentCode) {
      return "Elige el departamento donde se hará el trabajo.";
    }
    if (!draft.municipalityCode) {
      return "Elige la ciudad o municipio.";
    }
    if (!draft.address.trim()) {
      return "Escribe la dirección.";
    }
    return null;
  }

  if (step === "money") {
    const budgetItems = getFilledItems(draft.budgetItems);
    if (budgetItems.length === 0) {
      return "Agrega en qué se va a usar el dinero, con un nombre y un monto.";
    }
    if (hasIncompleteItem(budgetItems)) {
      return "Completa el nombre y el monto de cada uso del dinero.";
    }
    if (draft.supportingDocuments.length === 0) {
      return "Sube al menos una cotización o factura que respalde el presupuesto.";
    }
    if (!Number.isFinite(draft.daysLeft) || draft.daysLeft < 1) {
      return "La campaña necesita al menos 1 día para reunir el dinero.";
    }
    if (draft.daysLeft > 365) {
      return "La campaña puede durar hasta 365 días.";
    }
    return null;
  }

  if (step === "results") {
    const milestones = getFilledItems(draft.paymentMilestones);
    if (milestones.length === 0) {
      return "Agrega al menos un entregable con su pago.";
    }
    if (hasIncompleteItem(milestones)) {
      return "Completa qué van a entregar y cuánto dinero libera cada entregable.";
    }
    if (sumAmountCop(milestones) !== sumAmountCop(draft.budgetItems)) {
      return "Los pagos deben sumar lo mismo que el presupuesto.";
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
    validateCampaignStep("results", draft)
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
