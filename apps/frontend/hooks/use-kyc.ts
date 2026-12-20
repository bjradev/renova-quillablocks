"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { isPollarApiError } from "@pollar/core";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { saveKycStatus } from "@/lib/onboarding";

const COUNTRY = "CO";
/** Las llaves de testnet de Pollar tienen un límite diario: se consulta con calma. */
const REFRESH_MS = 20_000;

/**
 * KYC de Pollar. Pollar solo le cuenta el resultado a la sesión de la persona,
 * así que aquí se consulta y se guarda en Renova cada vez que cambia.
 */
export function useKyc() {
  const { getClient, openKycModal } = usePollar();
  const { user, setUser } = useInstitutionSession();
  const queryClient = useQueryClient();
  const [started, setStarted] = useState(false);
  const saved = user?.profile?.kycStatus ?? "none";
  const enabled = Boolean(user?.profile);

  const options = useQuery({
    queryKey: ["kyc-options", user?.id],
    queryFn: async () => {
      try {
        const { providers } = await getClient().getKycProviders(COUNTRY);
        return providers.length > 0;
      } catch (error) {
        if (
          isPollarApiError(error) &&
          error.code === "SDK_KYC_NOT_CONFIGURED"
        ) {
          return false;
        }
        throw error;
      }
    },
    enabled: enabled && saved !== "approved",
    staleTime: 5 * 60_000,
    retry: 1,
  });

  const statusKey = ["kyc-status", user?.id];
  const status = useQuery({
    queryKey: statusKey,
    queryFn: async () => {
      const kyc = await getClient().getKycStatus();
      if (kyc.status !== saved) setUser(await saveKycStatus(getClient(), kyc));
      return kyc;
    },
    enabled: enabled && options.data === true && saved !== "approved",
    retry: 1,
    refetchInterval: started ? REFRESH_MS : false,
  });

  return {
    status: saved,
    inReview: status.data?.decisionStatus === "manual_review",
    /** `undefined` mientras se averigua si Renova ya configuró un proveedor. */
    available: options.data,
    failed: options.isError || status.isError,
    checking: options.isFetching || status.isFetching,
    refresh: () => {
      if (options.data) void status.refetch();
      else void options.refetch();
    },
    start: () => {
      setStarted(true);
      openKycModal({
        country: COUNTRY,
        onApproved: () =>
          void queryClient.invalidateQueries({ queryKey: statusKey }),
      });
    },
  };
}
