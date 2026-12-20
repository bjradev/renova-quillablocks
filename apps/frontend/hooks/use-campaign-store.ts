"use client";

import { useSyncExternalStore } from "react";
import {
  getCampaignById,
  getCampaignStoreSnapshot,
  listInstitutionCampaigns,
  listPublicCampaigns,
  subscribeCampaignStore,
} from "@/lib/campaign-store";
import type { Campaign } from "@/lib/campaigns";

function useCampaignStoreSnapshot() {
  return useSyncExternalStore(
    subscribeCampaignStore,
    getCampaignStoreSnapshot,
    () => null,
  );
}

export function useCampaignStoreReady() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function usePublicCampaigns(): Campaign[] {
  const snapshot = useCampaignStoreSnapshot();
  return listPublicCampaigns(snapshot);
}

export function useInstitutionCampaigns(institutionId: string): Campaign[] {
  const snapshot = useCampaignStoreSnapshot();
  return listInstitutionCampaigns(institutionId, snapshot);
}

export function useCampaign(id: string): Campaign | undefined {
  const snapshot = useCampaignStoreSnapshot();
  return id ? getCampaignById(id, snapshot) : undefined;
}
