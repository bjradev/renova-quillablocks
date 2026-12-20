"use client";

import { useCallback, useState } from "react";
import { usePollar } from "@pollar/react";
import {
  cancelTransaction,
  confirmTransaction,
  type PreparedTransaction,
} from "@/lib/campaign-api";
import { explainSigningError } from "@/lib/signing-error";

export type ChainStep = "preparing" | "signing" | "confirming";

const CONFIRM_ATTEMPTS = 20;
const CONFIRM_DELAY_MS = 3_000;

/**
 * Prepara en el backend, firma con la wallet de la persona y espera a que el backend
 * vea la transacción en la red. Devuelve `confirmed` o `pending` si tarda más.
 */
export function useChainTransaction() {
  const { getClient, signAndSubmitTx } = usePollar();
  const [step, setStep] = useState<ChainStep | null>(null);

  const run = useCallback(
    async (
      prepare: () => Promise<PreparedTransaction>,
    ): Promise<"confirmed" | "pending"> => {
      const client = getClient();
      setStep("preparing");
      try {
        const { transactionId, unsignedXdr } = await prepare();
        setStep("signing");
        const outcome = await signAndSubmitTx(unsignedXdr);
        if (outcome.status === "error" && !outcome.hash) {
          // Nunca salió de la wallet: se libera el paso para volver a intentarlo.
          await cancelTransaction(client, transactionId).catch(() => undefined);
          throw new Error(
            explainSigningError(
              outcome.code,
              `${outcome.resultCode ?? ""} ${outcome.details ?? ""}`,
            ),
          );
        }

        setStep("confirming");
        const hash = "hash" in outcome ? outcome.hash : undefined;
        for (let attempt = 0; attempt < CONFIRM_ATTEMPTS; attempt += 1) {
          const result = await confirmTransaction(
            client,
            transactionId,
            hash,
          ).catch(() => null);
          if (result?.status === "confirmed") return "confirmed";
          if (result?.status === "failed") {
            throw new Error(
              "La red no aceptó la operación. No se movió dinero.",
            );
          }
          await new Promise((resolve) => setTimeout(resolve, CONFIRM_DELAY_MS));
        }
        return "pending";
      } finally {
        setStep(null);
      }
    },
    [getClient, signAndSubmitTx],
  );

  return { run, step };
}
