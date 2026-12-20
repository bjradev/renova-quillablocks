"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { CampaignPlan } from "@/components/campaigns/campaign-plan";
import { InstitutionCampaignPointsChip } from "@/components/institution/institution-campaign-points-chip";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelCampaignDetailLoading } from "@/components/loading/panel-campaign-detail-loading";
import { useCampaign, useCampaignStoreReady } from "@/hooks/use-campaign-store";
import { usePageReady } from "@/hooks/use-page-ready";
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
import { waitForPaint } from "@/lib/wait-for-paint";

export function InstitutionCampaignDetail({ campaignId }: { campaignId: string }) {
  const { ready, account } = useInstitutionSession();
  const storeReady = useCampaignStoreReady();
  const pageReady = usePageReady(ready && storeReady);
  const campaign = useCampaign(campaignId);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"finish" | "close" | "evidence" | null>(
    null,
  );

  if (!account) return <PanelCampaignDetailLoading loading />;

  if (account.status !== "approved") {
    return (
      <PanelCampaignDetailLoading loading={!pageReady}>
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu institución y otorgue el Sello Renova, podrás publicar campañas."
          href="/panel"
          action="Volver a la guía"
        />
      </PanelCampaignDetailLoading>
    );
  }

  if (!pageReady) return <PanelCampaignDetailLoading loading />;

  if (!campaign || campaign.institutionId !== account.id) {
    return (
      <PanelCampaignDetailLoading loading={false}>
        <div className="flex flex-col gap-3">
          <p className="text-body-regular text-text-secondary">
            No encontramos esa campaña en tu institución.
          </p>
          <ButtonLink href="/panel/campanas" variant="secondary" className="w-fit">
            Volver a campañas
          </ButtonLink>
        </div>
      </PanelCampaignDetailLoading>
    );
  }

  const progress = getFundingPercentage(campaign.raisedCop, campaign.goalCop);

  async function run(kind: "finish" | "close" | "evidence", action: () => void) {
    if (pending) return;
    setPending(kind);
    try {
      await waitForPaint();
      action();
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo actualizar la campaña.");
    } finally {
      setPending(null);
    }
  }

  return (
    <PanelCampaignDetailLoading loading={false}>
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
          leadingIcon={pending === "finish" ? ButtonSpinner : undefined}
          aria-busy={pending === "finish" || undefined}
          onClick={() => void run("finish", () => markCampaignFinished(campaign.id))}
        >
          {pending === "finish" ? "Finalizando campaña" : "Finalizar campaña"}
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
              void run("evidence", () => addCampaignEvidence(campaign.id, file));
            }}
          />
          <Button
            className="w-fit"
            disabled={campaign.evidence.length === 0}
            leadingIcon={pending === "close" ? ButtonSpinner : undefined}
            aria-busy={pending === "close" || undefined}
            onClick={() => void run("close", () => completeCampaign(campaign.id))}
          >
            {pending === "close" ? "Cerrando campaña" : "Cerrar campaña"}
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
    </PanelCampaignDetailLoading>
  );
}
