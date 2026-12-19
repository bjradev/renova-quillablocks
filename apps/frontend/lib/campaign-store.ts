import {
  DEFAULT_CAMPAIGN_IMAGE,
  validateCampaignDraft,
  type Campaign,
  type CampaignDraft,
  type CampaignEvidence,
  type CampaignInstitution,
} from "@/lib/campaigns";
import { SEED_CAMPAIGNS } from "@/lib/campaign-seed";

const STORE_KEY = "renova.mock.campaigns";
export const CAMPAIGN_STORE_EVENT = "renova.mock.campaigns";

interface CampaignPatch {
  raisedCop?: number;
  donorsCount?: number;
  status?: Campaign["status"];
  evidence?: CampaignEvidence[];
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
  window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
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
  };
}

function allCampaigns(raw?: string | null): Campaign[] {
  const store = readStore(raw);
  return [...SEED_CAMPAIGNS, ...store.created].map((campaign) =>
    applyPatch(campaign, store.patches[campaign.id]),
  );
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
  return allCampaigns(raw);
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

export function createCampaign(
  institution: CampaignInstitution & { id: string },
  draft: CampaignDraft,
): Campaign {
  const error = validateCampaignDraft(draft);
  if (error) throw new Error(error);

  const budgetItems = draft.budgetItems
    .filter((item) => item.title.trim() && item.amountCop > 0)
    .map((item, index) => ({
      id: `budget-${index + 1}`,
      title: item.title.trim(),
      amountCop: item.amountCop,
    }));
  const deliverables = draft.deliverables
    .map((title) => title.trim())
    .filter(Boolean)
    .map((title, index) => ({ id: `deliverable-${index + 1}`, title }));
  const paymentMilestones = draft.paymentMilestones
    .filter((item) => item.title.trim() && item.amountCop > 0)
    .map((item, index) => ({
      id: `milestone-${index + 1}`,
      title: item.title.trim(),
      amountCop: item.amountCop,
    }));

  const campaign: Campaign = {
    id: `camp-${Date.now()}`,
    institutionId: institution.id,
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    location: draft.location.trim(),
    impactHighlight: draft.impactHighlight.trim(),
    impactMilestones: deliverables.map((item) => item.title),
    imageUrl: draft.imageUrl.trim() || DEFAULT_CAMPAIGN_IMAGE,
    imageAlt: draft.title.trim(),
    raisedCop: 0,
    goalCop: draft.goalCop,
    donorsCount: 0,
    daysLeft: draft.daysLeft,
    createdAt: new Date().toISOString().slice(0, 10),
    institution: {
      name: institution.name,
      initials: institution.initials,
      avatarColor: institution.avatarColor,
      verifiedAt: institution.verifiedAt,
    },
    budgetItems,
    deliverables,
    paymentMilestones,
    status: "active",
    evidence: [],
  };

  const store = readStore();
  writeStore({ ...store, created: [...store.created, campaign] });
  return campaign;
}

export function donateToCampaign(id: string, amountCop: number): Campaign {
  if (!Number.isFinite(amountCop) || amountCop <= 0) {
    throw new Error("El aporte debe ser mayor a cero.");
  }

  const campaign = getCampaignById(id);
  if (!campaign) throw new Error("La campaña no existe.");
  if (campaign.status !== "active" || campaign.daysLeft <= 0) {
    throw new Error("Esta campaña ya no recibe donaciones.");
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
  file: { name: string; size: number },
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

let didSimulateFetch = false;

export async function fetchCampaigns(): Promise<Campaign[]> {
  if (!didSimulateFetch) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    didSimulateFetch = true;
  }
  return listPublicCampaigns();
}
