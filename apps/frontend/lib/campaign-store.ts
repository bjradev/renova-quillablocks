import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  DEFAULT_CAMPAIGN_IMAGE,
  formatCampaignLocation,
  isDonorVisibleCampaign,
  validateCampaignDraft,
  validateDonationAmount,
  type Campaign,
  type CampaignDocument,
  type CampaignDocumentKind,
  type CampaignDraft,
  type CampaignEvidence,
  type CampaignInstitution,
  type CampaignReviewDecision,
  type CampaignReviewResponse,
} from "@/lib/campaigns";
import { SEED_CAMPAIGNS } from "@/lib/campaign-seed";

const STORE_KEY = "renova.mock.campaigns";
export const CAMPAIGN_STORE_EVENT = "renova.mock.campaigns";

interface CampaignPatch {
  raisedCop?: number;
  donorsCount?: number;
  status?: Campaign["status"];
  evidence?: CampaignEvidence[];
  supportingDocuments?: CampaignDocument[];
  reviewDecision?: CampaignReviewDecision;
}

interface CampaignStore {
  created: Campaign[];
  patches: Record<string, CampaignPatch>;
}

const EMPTY_STORE: CampaignStore = { created: [], patches: {} };

function canUseStorage() {
  return typeof window !== "undefined";
}

function parseStore(raw: string | null): CampaignStore {
  if (!raw) return EMPTY_STORE;
  try {
    const parsed = JSON.parse(raw) as CampaignStore;
    return {
      created: Array.isArray(parsed.created) ? parsed.created : [],
      patches: parsed.patches && typeof parsed.patches === "object" ? parsed.patches : {},
    };
  } catch {
    return EMPTY_STORE;
  }
}

function readStore(raw?: string | null): CampaignStore {
  if (raw !== undefined) return parseStore(raw);
  if (!canUseStorage()) return EMPTY_STORE;
  return parseStore(window.localStorage.getItem(STORE_KEY));
}

function writeStore(store: CampaignStore) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    throw new Error("No se pudo guardar. Prueba con una foto más liviana.");
  }
  window.dispatchEvent(new Event(CAMPAIGN_STORE_EVENT));
}

function applyPatch(campaign: Campaign, patch?: CampaignPatch): Campaign {
  if (!patch) return campaign;
  return {
    ...campaign,
    raisedCop: patch.raisedCop ?? campaign.raisedCop,
    donorsCount: patch.donorsCount ?? campaign.donorsCount,
    status: patch.status ?? campaign.status,
    evidence: patch.evidence ?? campaign.evidence,
    supportingDocuments: patch.supportingDocuments ?? campaign.supportingDocuments,
    reviewDecision: patch.reviewDecision ?? campaign.reviewDecision,
  };
}

function isSupportedDocumentKind(kind: string): kind is CampaignDocumentKind {
  return kind in CAMPAIGN_DOCUMENT_KIND_LABEL;
}

function normalizeCampaign(campaign: Campaign): Campaign {
  return {
    ...campaign,
    evidence: campaign.evidence ?? [],
    supportingDocuments: (campaign.supportingDocuments ?? []).filter(
      (document) => isSupportedDocumentKind(document.kind),
    ),
  };
}

function allCampaigns(raw?: string | null): Campaign[] {
  const store = readStore(raw);
  return [...SEED_CAMPAIGNS, ...store.created].map((campaign) =>
    applyPatch(normalizeCampaign(campaign), store.patches[campaign.id]),
  );
}

function upsertCreated(campaign: Campaign) {
  const store = readStore();
  const index = store.created.findIndex((item) => item.id === campaign.id);
  const created =
    index >= 0
      ? store.created.map((item) => (item.id === campaign.id ? campaign : item))
      : [...store.created, campaign];
  writeStore({ ...store, created });
}

function filledBudgetItems(draft: CampaignDraft) {
  return draft.budgetItems
    .filter((item) => item.title.trim() && item.amountCop > 0)
    .map((item, index) => ({
      id: `budget-${index + 1}`,
      title: item.title.trim(),
      amountCop: item.amountCop,
    }));
}

function filledDeliverables(draft: CampaignDraft) {
  return draft.deliverables
    .map((title) => title.trim())
    .filter(Boolean)
    .map((title, index) => ({ id: `deliverable-${index + 1}`, title }));
}

function filledMilestones(draft: CampaignDraft) {
  return draft.paymentMilestones
    .filter((item) => item.title.trim() && item.amountCop > 0)
    .map((item, index) => ({
      id: `milestone-${index + 1}`,
      title: item.title.trim(),
      amountCop: item.amountCop,
    }));
}

function documentsFromDraft(
  draft: CampaignDraft,
  previous: CampaignDocument[] = [],
): CampaignDocument[] {
  return draft.supportingDocuments.map((item, index) => {
    const existing = previous.find(
      (document) =>
        document.kind === item.kind &&
        document.name === item.name &&
        document.size === item.size,
    );
    return (
      existing ?? {
        id: `document-${Date.now()}-${index + 1}`,
        kind: item.kind,
        name: item.name,
        size: item.size,
        uploadedAt: new Date().toISOString(),
      }
    );
  });
}

function campaignFromDraft(
  institution: CampaignInstitution & { id: string },
  draft: CampaignDraft,
  current?: Campaign,
): Campaign {
  const deliverables = filledDeliverables(draft);
  return {
    id: current?.id ?? `camp-${Date.now()}`,
    institutionId: institution.id,
    title: draft.title.trim() || "Campaña sin título",
    summary: draft.summary.trim(),
    location:
      formatCampaignLocation(draft) || current?.location.trim() || "",
    department: draft.department.trim(),
    sector: draft.sector.trim(),
    address: draft.address.trim(),
    activityDate: draft.activityDate.trim() || undefined,
    impactHighlight: draft.impactHighlight.trim(),
    impactMilestones: deliverables.map((item) => item.title),
    imageUrl: draft.imageUrl.trim() || DEFAULT_CAMPAIGN_IMAGE,
    imageAlt: draft.title.trim() || "Campaña sin título",
    raisedCop: current?.raisedCop ?? 0,
    goalCop: draft.goalCop,
    donorsCount: current?.donorsCount ?? 0,
    daysLeft: draft.daysLeft > 0 ? draft.daysLeft : 30,
    createdAt: current?.createdAt ?? new Date().toISOString().slice(0, 10),
    institution: {
      name: institution.name,
      initials: institution.initials,
      avatarColor: institution.avatarColor,
      verifiedAt: institution.verifiedAt,
    },
    budgetItems: filledBudgetItems(draft),
    deliverables,
    paymentMilestones: filledMilestones(draft),
    status: current?.status ?? "draft",
    evidence: current?.evidence ?? [],
    supportingDocuments: documentsFromDraft(
      draft,
      current?.supportingDocuments ?? [],
    ),
    wizardStep: current?.wizardStep,
  };
}

export function subscribeCampaignStore(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CAMPAIGN_STORE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CAMPAIGN_STORE_EVENT, onStoreChange);
  };
}

export function getCampaignStoreSnapshot() {
  return window.localStorage.getItem(STORE_KEY);
}

export function listPublicCampaigns(raw?: string | null): Campaign[] {
  return allCampaigns(raw).filter(isDonorVisibleCampaign);
}

export function findInstitutionDraft(
  institutionId: string,
  raw?: string | null,
): Campaign | undefined {
  return listInstitutionCampaigns(institutionId, raw)
    .filter((campaign) => campaign.status === "draft")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))[0];
}

export function listInstitutionCampaigns(
  institutionId: string,
  raw?: string | null,
): Campaign[] {
  return allCampaigns(raw).filter(
    (campaign) => campaign.institutionId === institutionId,
  );
}

export function getCampaignById(
  id: string,
  raw?: string | null,
): Campaign | undefined {
  return allCampaigns(raw).find((campaign) => campaign.id === id);
}

export function saveCampaignDraft(
  institution: CampaignInstitution & { id: string },
  draft: CampaignDraft,
  campaignId?: string,
  wizardStep?: Campaign["wizardStep"],
): Campaign {
  const current = campaignId ? getCampaignById(campaignId) : undefined;
  if (campaignId && !current) throw new Error("La campaña no existe.");
  if (current && current.institutionId !== institution.id) {
    throw new Error("Esa campaña no pertenece a tu organización.");
  }
  if (current && current.status !== "draft") {
    throw new Error("Solo un borrador se puede seguir editando.");
  }

  const campaign = {
    ...campaignFromDraft(institution, draft, current),
    wizardStep: wizardStep ?? current?.wizardStep ?? "project",
  };
  upsertCreated({ ...campaign, status: "draft" });
  return { ...campaign, status: "draft" };
}

export function deleteCampaignDraft(
  institutionId: string,
  campaignId: string,
): void {
  const campaign = getCampaignById(campaignId);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.institutionId !== institutionId) {
    throw new Error("Esa campaña no pertenece a tu organización.");
  }
  if (campaign.status !== "draft") {
    throw new Error("Solo se puede eliminar un borrador.");
  }

  const store = readStore();
  const created = store.created.filter((item) => item.id !== campaignId);
  if (created.length === store.created.length) {
    throw new Error("Ese borrador no se puede eliminar.");
  }

  const patches = { ...store.patches };
  delete patches[campaignId];
  writeStore({ created, patches });
}

export function submitCampaignForReview(
  institution: CampaignInstitution & { id: string },
  draft: CampaignDraft,
  campaignId?: string,
): Campaign {
  const error = validateCampaignDraft(draft);
  if (error) throw new Error(error);

  const saved = saveCampaignDraft(institution, draft, campaignId);
  const campaign = { ...saved, status: "in_review" as const };
  upsertCreated(campaign);
  return campaign;
}

export function donateToCampaign(id: string, amountCop: number): Campaign {
  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "active" || campaign.daysLeft <= 0) {
    throw new Error("Esta campaña ya no recibe donaciones.");
  }

  const amountError = validateDonationAmount(campaign, amountCop);
  if (amountError) {
    throw new Error(amountError);
  }

  const store = readStore();
  const next: Campaign = {
    ...campaign,
    raisedCop: campaign.raisedCop + amountCop,
    donorsCount: campaign.donorsCount + 1,
  };
  writeStore({
    ...store,
    patches: {
      ...store.patches,
      [id]: {
        ...store.patches[id],
        raisedCop: next.raisedCop,
        donorsCount: next.donorsCount,
      },
    },
  });
  return next;
}

export function markCampaignFinished(id: string): Campaign {
  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "active") {
    throw new Error("Solo una campaña activa puede finalizarse.");
  }

  const store = readStore();
  writeStore({
    ...store,
    patches: {
      ...store.patches,
      [id]: { ...store.patches[id], status: "awaiting_evidence" },
    },
  });
  return { ...campaign, status: "awaiting_evidence" };
}

export function addCampaignEvidence(
  id: string,
  file: { name: string; size: number; previewUrl?: string },
): Campaign {
  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "awaiting_evidence") {
    throw new Error("La evidencia se carga cuando la campaña se finaliza.");
  }

  const evidence: CampaignEvidence = {
    id: `evidence-${Date.now()}`,
    name: file.name,
    size: file.size,
    uploadedAt: new Date().toISOString(),
    previewUrl: file.previewUrl,
  };
  const nextEvidence = [...campaign.evidence, evidence];
  const store = readStore();
  writeStore({
    ...store,
    patches: {
      ...store.patches,
      [id]: { ...store.patches[id], evidence: nextEvidence },
    },
  });
  return { ...campaign, evidence: nextEvidence };
}

export function completeCampaign(id: string): Campaign {
  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "awaiting_evidence") {
    throw new Error("Primero finaliza la campaña y carga su evidencia.");
  }
  if (campaign.evidence.length === 0) {
    throw new Error("Toda campaña finalizada debe cargar su evidencia.");
  }

  const store = readStore();
  writeStore({
    ...store,
    patches: {
      ...store.patches,
      [id]: { ...store.patches[id], status: "completed" },
    },
  });
  return { ...campaign, status: "completed" };
}

function buildSubmittedDocuments(
  kind: CampaignDocumentKind,
  files: Array<{ name: string; size: number }>,
): CampaignDocument[] {
  const now = new Date().toISOString();
  return files.map((file, index) => ({
    id: `doc-${Date.now()}-${index + 1}`,
    kind,
    name: file.name,
    size: file.size,
    uploadedAt: now,
  }));
}

export function submitCampaignAppeal(
  id: string,
  input: { message: string; files?: Array<{ name: string; size: number }> },
): Campaign {
  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "rejected" && campaign.status !== "cancelled") {
    throw new Error("Solo puedes apelar campañas rechazadas o canceladas.");
  }

  const trimmed = input.message.trim();
  if (!trimmed) {
    throw new Error("Escribe los argumentos de tu apelación antes de enviarla.");
  }

  const uploadedDocs = buildSubmittedDocuments("appeal_support", input.files ?? []);
  const response: CampaignReviewResponse = {
    id: `response-${Date.now()}`,
    kind: "appeal",
    message: trimmed,
    documents: uploadedDocs,
    submittedAt: new Date().toISOString(),
  };

  const baseDecision: CampaignReviewDecision = campaign.reviewDecision ?? {
    reason:
      campaign.status === "rejected"
        ? "Solicitud rechazada durante la revisión"
        : "Campaña cancelada",
    details: "",
    decidedAt: new Date().toISOString().slice(0, 10),
  };

  const nextDecision: CampaignReviewDecision = {
    ...baseDecision,
    previousStatus: campaign.status,
    responses: [...(baseDecision.responses ?? []), response],
  };
  const nextSupportingDocs = [...campaign.supportingDocuments, ...uploadedDocs];

  const store = readStore();
  writeStore({
    ...store,
    patches: {
      ...store.patches,
      [id]: {
        ...store.patches[id],
        status: "in_review",
        supportingDocuments: nextSupportingDocs,
        reviewDecision: nextDecision,
      },
    },
  });

  return {
    ...campaign,
    status: "in_review",
    supportingDocuments: nextSupportingDocs,
    reviewDecision: nextDecision,
  };
}

export function submitCampaignDocumentationResponse(
  id: string,
  input: { message: string; files?: Array<{ name: string; size: number }> },
): Campaign {
  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "changes_requested") {
    throw new Error(
      "Esta campaña no tiene una solicitud pendiente de documentación.",
    );
  }

  const trimmed = input.message.trim();
  const files = input.files ?? [];
  if (!trimmed && files.length === 0) {
    throw new Error("Adjunta al menos un documento o escribe una respuesta.");
  }

  const uploadedDocs = buildSubmittedDocuments("additional_document", files);
  const response: CampaignReviewResponse = {
    id: `response-${Date.now()}`,
    kind: "documentation_response",
    message: trimmed || "Se adjunta la documentación solicitada.",
    documents: uploadedDocs,
    submittedAt: new Date().toISOString(),
  };

  const baseDecision: CampaignReviewDecision = campaign.reviewDecision ?? {
    reason: "Documentación adicional solicitada",
    details: "",
    decidedAt: new Date().toISOString().slice(0, 10),
  };

  const nextDecision: CampaignReviewDecision = {
    ...baseDecision,
    previousStatus: "changes_requested",
    missingItems: baseDecision.missingItems?.map((item) => ({
      ...item,
      resolved: true,
    })),
    responses: [...(baseDecision.responses ?? []), response],
  };
  const nextSupportingDocs = [...campaign.supportingDocuments, ...uploadedDocs];

  const store = readStore();
  writeStore({
    ...store,
    patches: {
      ...store.patches,
      [id]: {
        ...store.patches[id],
        status: "in_review",
        supportingDocuments: nextSupportingDocs,
        reviewDecision: nextDecision,
      },
    },
  });

  return {
    ...campaign,
    status: "in_review",
    supportingDocuments: nextSupportingDocs,
    reviewDecision: nextDecision,
  };
}

let didSimulateFetch = false;

export async function fetchCampaigns(): Promise<Campaign[]> {
  if (!didSimulateFetch) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    didSimulateFetch = true;
  }
  return listPublicCampaigns();
}
