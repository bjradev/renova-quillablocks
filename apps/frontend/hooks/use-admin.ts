"use client";

import { usePollar } from "@pollar/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import {
  fetchAdminInstitution,
  fetchAdminOverview,
  fetchEvidence,
  fetchSealApplications,
  fetchSealHistory,
} from "@/lib/admin-api";

export function useSealApplications() {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["seal-applications", user?.id],
    queryFn: () => fetchSealApplications(getClient()),
    enabled: Boolean(user?.isSuperAdmin),
  });
}

export function useSealHistory(id: string, page: number) {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["seal-history", user?.id, id, page],
    queryFn: () => fetchSealHistory(getClient(), id, page),
    enabled: Boolean(user?.isSuperAdmin),
    placeholderData: keepPreviousData,
  });
}

/** Todas las evidencias que Renova puede abrir, también las ya pagadas. */
export function useEvidence() {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["evidence-queue", user?.id],
    queryFn: () => fetchEvidence(getClient()),
    enabled: Boolean(user?.isSuperAdmin),
  });
}

export function useAdminOverview() {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["admin-overview", user?.id],
    queryFn: () => fetchAdminOverview(getClient()),
    enabled: Boolean(user?.isSuperAdmin),
  });
}

export function useAdminInstitution(id: string) {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["institution", "admin", id, user?.id],
    queryFn: () => fetchAdminInstitution(getClient(), id),
    enabled: Boolean(user?.isSuperAdmin),
  });
}
