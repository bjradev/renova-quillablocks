"use client";

import { usePollar } from "@pollar/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { explainSigningError } from "@/lib/signing-error";
import { createTestAccount, fetchStellarAccount } from "@/lib/stellar-account";
import { USDC_ISSUER } from "@/lib/stellar-links";

/** USDC de la wallet que inició sesión, sea de Pollar o de la persona. */
export function useUsdcBalance() {
  const { getClient, wallet } = usePollar();
  const address = wallet?.address ?? null;
  const query = useQuery({
    queryKey: ["stellar-account", address],
    queryFn: () => fetchStellarAccount(address ?? ""),
    enabled: address !== null,
  });

  const activation = useMutation({
    mutationFn: async () => {
      if (!address) return;
      if (!query.data?.exists) await createTestAccount(address);
      const outcome = await getClient().setTrustline({
        code: "USDC",
        issuer: USDC_ISSUER,
      });
      if (outcome.status === "error") {
        throw new Error(explainSigningError(outcome.code, outcome.details));
      }
      await query.refetch();
    },
  });

  return {
    address,
    isExternal: wallet?.custody === "external",
    /** Nulo mientras no se conoce. */
    balance: query.data?.usdc ?? null,
    needsActivation: query.data ? !query.data.acceptsUsdc : false,
    isLoading: query.isFetching,
    error: activation.error?.message ?? query.error?.message ?? null,
    isActivating: activation.isPending,
    activate: () => activation.mutate(),
    refresh: query.refetch,
  };
}
