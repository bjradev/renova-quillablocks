"use client";

import { useCallback, useMemo } from "react";
import { usePollar } from "@pollar/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import {
  fetchInstitutionCampaigns,
  fetchMyDonations,
  fetchPlatformStats,
  fetchPublicCampaigns,
  fetchReviewCampaigns,
} from "@/lib/campaign-api";
import type { Campaign } from "@/lib/campaigns";

const EMPTY: Campaign[] = [];
const STALE_MS = 30_000;

/** Campañas publicadas: lo que ve cualquier donante. */
export function usePublicCampaigns() {
  const query = useQuery({
    queryKey: ["campaigns"],
    queryFn: fetchPublicCampaigns,
    staleTime: STALE_MS,
  });
  return {
    campaigns: query.data ?? EMPTY,
    isLoading: query.isPending,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}

export function usePlatformStats() {
  return useQuery({
    queryKey: ["platform-stats"],
    queryFn: fetchPlatformStats,
    staleTime: STALE_MS,
  }).data;
}

/** Campañas de la organización que inició sesión, con borradores y revisión. */
export function useInstitutionCampaigns() {
  const { getClient } = usePollar();
  const { account } = useInstitutionSession();
  const enabled = account?.status === "approved";
  const query = useQuery({
    queryKey: ["institution-campaigns", account?.id],
    queryFn: () => fetchInstitutionCampaigns(getClient()),
    enabled,
    staleTime: STALE_MS,
  });
  return {
    campaigns: query.data ?? EMPTY,
    /** Ya se sabe qué campañas hay, o no hay nada que cargar. */
    ready: !enabled || query.isSuccess || query.isError,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}

export function useInstitutionCampaign(id: string | undefined) {
  const { campaigns, ...state } = useInstitutionCampaigns();
  const campaign = useMemo(
    () => campaigns.find((item) => item.id === id),
    [campaigns, id],
  );
  return { campaign, ...state };
}

export function useMyDonations() {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["donations", user?.id],
    queryFn: () => fetchMyDonations(getClient()),
    enabled: Boolean(user),
    // Una donación pendiente se confirma sola en unos segundos.
    refetchInterval: (query) =>
      query.state.data?.some((donation) => donation.status === "pending")
        ? 15_000
        : false,
  });
}

/** Campañas que esperan la aprobación de Renova. */
export function useReviewCampaigns() {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["review-campaigns", user?.id],
    queryFn: () => fetchReviewCampaigns(getClient()),
    enabled: Boolean(user?.isSuperAdmin),
  });
}

/** Vuelve a leer todo lo que cambia cuando cambia una campaña o una donación. */
export function useRefreshCampaigns() {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all(
        [
          "campaigns",
          "institution-campaigns",
          "review-campaigns",
          "evidence-queue",
          "admin-overview",
          "platform-stats",
          "donations",
          "institution",
          "renova-donations",
          "points",
        ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      ),
    [queryClient],
  );
}
