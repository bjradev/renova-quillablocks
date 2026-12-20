"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import {
  useChainTransaction,
  type ChainStep,
} from "@/hooks/use-chain-transaction";
import { approveCampaign } from "@/lib/campaign-api";
import { formatCurrencyCop, type Campaign } from "@/lib/campaigns";

const STEP_LABEL: Record<ChainStep, string> = {
  preparing: "Preparando el fondo",
  signing: "Esperando tu firma",
  confirming: "Confirmando en la red",
};

/** Aprobar firma el fondo protegido; la campaña se publica cuando queda en la red. */
export function ReviewCampaignItem({
  campaign,
  onOpen,
}: {
  campaign: Campaign;
  onOpen: () => void;
}) {
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const { run, step } = useChainTransaction();
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  async function approve() {
    if (step) return;
    setError(null);
    try {
      const result = await run(() => approveCampaign(getClient(), campaign.id));
      setWaiting(result === "pending");
      await refreshCampaigns();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No pudimos aprobar la campaña.",
      );
    }
  }

  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-headline-semibold text-text-primary">
          {campaign.title}
        </h2>
        <p className="text-body-regular text-text-secondary">
          {campaign.institution.name} · {formatCurrencyCop(campaign.goalCop)} ·{" "}
          {campaign.paymentMilestones.length} entregables
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Chip variant="caption" color="yellow">
            {campaign.status === "active" ? "Activa sin fondo" : "En revisión"}
          </Chip>
        </div>
        {waiting ? (
          <p className="text-body-medium text-text-primary" role="status">
            La red está tardando. Actualiza la página en un minuto.
          </p>
        ) : null}
        {error ? (
          <p className="text-body-regular text-text-error-primary" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Button variant="secondary" size="small" onClick={onOpen}>
          Ver campaña
        </Button>
        <Button
          size="small"
          leadingIcon={step ? ButtonSpinner : undefined}
          aria-busy={Boolean(step) || undefined}
          onClick={() => void approve()}
        >
          {step ? STEP_LABEL[step] : "Aprobar y firmar"}
        </Button>
      </div>
    </li>
  );
}
