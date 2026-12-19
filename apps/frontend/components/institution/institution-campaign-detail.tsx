"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { CampaignPlan } from "@/components/campaigns/campaign-plan";
import { InstitutionCampaignPointsChip } from "@/components/institution/institution-campaign-points-chip";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useCampaign } from "@/hooks/use-campaign-store";
import {
  addCampaignEvidence,
  completeCampaign,
  markCampaignFinished,
} from "@/lib/campaign-store";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  formatCurrencyCop,
  getFundingPercentage,
} from "@/lib/campaigns";

export function InstitutionCampaignDetail({ campaignId }: { campaignId: string }) {
  const { account } = useInstitutionSession();
  const campaign = useCampaign(campaignId);
  const [error, setError] = useState<string | null>(null);

  if (!account) return null;

  if (account.status !== "approved") {
    return (
      <InstitutionLockedNotice
        title="Campañas bloqueadas"
        description="Cuando Renova apruebe tu institución y otorgue el Sello Renova, podrás publicar campañas."
        href="/panel"
        action="Volver a la guía"
      />
    );
  }

  if (!campaign || campaign.institutionId !== account.id) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-body-regular text-text-secondary">
          No encontramos esa campaña en tu institución.
        </p>
        <ButtonLink href="/panel/campanas" variant="secondary" className="w-fit">
          Volver a campañas
        </ButtonLink>
      </div>
    );
  }

  const progress = getFundingPercentage(campaign.raisedCop, campaign.goalCop);

  function run(action: () => void) {
    try {
      action();
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo actualizar la campaña.");
    }
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">{campaign.title}</h1>
          <p className="text-body-regular text-text-secondary">{campaign.location}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <InstitutionCampaignPointsChip raisedCop={campaign.raisedCop} />
          <Chip variant="caption" color={campaignStatusColor(campaign.status)}>
            {CAMPAIGN_STATUS_LABEL[campaign.status]}
          </Chip>
        </div>
      </div>

      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <ProgressBar
          label="Avance de la meta"
          value={progress}
          size="lg"
        />
        <p className="text-body-medium text-text-primary tabular-nums">
          {formatCurrencyCop(campaign.raisedCop)} de {formatCurrencyCop(campaign.goalCop)} ·{" "}
          {campaign.donorsCount} donantes
        </p>
        <p className="text-body-regular text-text-secondary">{campaign.summary}</p>
      </section>

      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <CampaignPlan campaign={campaign} />
      </section>

      {campaign.status === "active" ? (
        <Button
          className="w-fit"
          onClick={() => run(() => markCampaignFinished(campaign.id))}
        >
          Finalizar campaña
        </Button>
      ) : null}

      {campaign.status === "awaiting_evidence" ? (
        <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <h2 className="text-headline-semibold text-text-primary">
            Carga la evidencia de cierre
          </h2>
          <p className="text-body-regular text-text-secondary">
            Toda campaña finalizada debe cargar evidencia antes de cerrarse.
          </p>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            aria-label="Cargar evidencia de la campaña"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              run(() => addCampaignEvidence(campaign.id, file));
            }}
          />
          <Button
            className="w-fit"
            disabled={campaign.evidence.length === 0}
            onClick={() => run(() => completeCampaign(campaign.id))}
          >
            Cerrar campaña
          </Button>
        </section>
      ) : null}

      {error ? (
        <p className="text-body-regular text-text-error-primary" role="alert">
          {error}
        </p>
      ) : null}

      <ButtonLink href="/panel/campanas" variant="secondary" className="w-fit">
        Volver a campañas
      </ButtonLink>
    </div>
  );
}
