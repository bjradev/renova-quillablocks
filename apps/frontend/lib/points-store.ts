import { listInstitutionCampaigns } from "@/lib/campaign-store";
import {
  getAffiliateProduct,
  summarizeInstitutionPoints,
  type PointsRedemption,
} from "@/lib/institution-points";

const STORE_KEY = "renova.mock.points";
export const POINTS_STORE_EVENT = "renova.mock.points";

interface PointsStore {
  redemptions: PointsRedemption[];
}

const EMPTY_STORE: PointsStore = { redemptions: [] };

function canUseStorage() {
  return typeof window !== "undefined";
}

function parseStore(raw: string | null): PointsStore {
  if (!raw) return EMPTY_STORE;
  try {
    const parsed = JSON.parse(raw) as PointsStore;
    return {
      redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : [],
    };
  } catch {
    return EMPTY_STORE;
  }
}

function readStore(raw?: string | null): PointsStore {
  if (raw !== undefined) return parseStore(raw);
  if (!canUseStorage()) return EMPTY_STORE;
  return parseStore(window.localStorage.getItem(STORE_KEY));
}

function writeStore(store: PointsStore) {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(POINTS_STORE_EVENT));
}

export function subscribePointsStore(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(POINTS_STORE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(POINTS_STORE_EVENT, onStoreChange);
  };
}

export function getPointsStoreSnapshot() {
  return window.localStorage.getItem(STORE_KEY);
}

export function listInstitutionRedemptions(
  institutionId: string,
  raw?: string | null,
): PointsRedemption[] {
  return readStore(raw)
    .redemptions.filter((redemption) => redemption.institutionId === institutionId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function redeemAffiliateProduct(
  institutionId: string,
  productId: string,
): PointsRedemption {
  const product = getAffiliateProduct(productId);
  if (!product) throw new Error("Ese producto no está en la tienda de afiliados.");

  const campaigns = listInstitutionCampaigns(institutionId);
  const redemptions = listInstitutionRedemptions(institutionId);
  const { balance } = summarizeInstitutionPoints(campaigns, redemptions);

  if (balance < product.pointsCost) {
    throw new Error("No tienes puntos suficientes para este canje.");
  }

  const redemption: PointsRedemption = {
    id: crypto.randomUUID(),
    institutionId,
    productId: product.id,
    productName: product.name,
    partner: product.partner,
    points: product.pointsCost,
    createdAt: new Date().toISOString(),
  };

  const store = readStore();
  writeStore({ redemptions: [...store.redemptions, redemption] });
  return redemption;
}
