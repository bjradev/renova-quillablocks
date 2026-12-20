"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import {
  RiArrowLeftLine,
  RiFlagLine,
  RiGroupLine,
  RiMapPinLine,
  RiTimeLine,
  RiWallet3Line,
} from "@remixicon/react";
import {
  StatCards,
  type Stat,
} from "@/components/application/dashboard/stat-cards";
import { LoadError } from "@/components/campaigns/load-error";
import { Chip } from "@/components/base/badges/chip";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionCampaignBudgetChart } from "@/components/institution/institution-campaign-budget-chart";
import { InstitutionCampaignGoalChart } from "@/components/institution/institution-campaign-goal-chart";
import { InstitutionCampaignPlanBreakdown } from "@/components/institution/institution-campaign-plan-breakdown";
import { InstitutionCampaignPointsChip } from "@/components/institution/institution-campaign-points-chip";
import { InstitutionCampaignStatusPanel } from "@/components/institution/institution-campaign-status-panel";
import { InstagramCampaignButton } from "@/components/institution/instagram-campaign-button";
import { InstitutionEscrowCard } from "@/components/institution/institution-escrow-card";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelCampaignDetailLoading } from "@/components/loading/panel-campaign-detail-loading";
import {
  useInstitutionCampaign,
  useRefreshCampaigns,
} from "@/hooks/use-campaigns";
import { usePageReady } from "@/hooks/use-page-ready";
import { finishCampaign } from "@/lib/campaign-api";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  getFundingPercentage,
} from "@/lib/campaigns";

export function InstitutionCampaignDetail({
  campaignId,
}: {
  campaignId: string;
}) {
  const { ready, account } = useInstitutionSession();
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const {
    campaign,
    ready: campaignsReady,
    error: loadError,
    refetch,
  } = useInstitutionCampaign(campaignId);
  const pageReady = usePageReady(ready && campaignsReady);
  const [finishDialogOpen, setFinishDialogOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!account) return <PanelCampaignDetailLoading loading />;

  if (account.status !== "approved") {
    return (
      <PanelCampaignDetailLoading loading={!pageReady}>
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu organización y otorgue el Sello Renova, podrás publicar campañas."
          href="/panel"
          action="Volver a la guía"
        />
      </PanelCampaignDetailLoading>
    );
  }

  if (!pageReady) return <PanelCampaignDetailLoading loading />;

  if (loadError) {
    return <LoadError message={loadError} onRetry={() => void refetch()} />;
  }

  if (!campaign) {
    return (
      <PanelCampaignDetailLoading loading={false}>
        <div className="flex flex-col gap-3">
          <p className="text-body-regular text-text-secondary">
            No encontramos esa campaña en tu organización.
          </p>
          <ButtonLink
            href="/panel/campanas"
            variant="secondary"
            className="w-fit"
          >
            Volver a campañas
          </ButtonLink>
        </div>
      </PanelCampaignDetailLoading>
    );
  }

  const progress = getFundingPercentage(campaign.raisedCop, campaign.goalCop);
  const remainingCop = Math.max(0, campaign.goalCop - campaign.raisedCop);

  const stats: Stat[] = [
    {
      icon: RiWallet3Line,
      label: "Recaudado",
      value: <CopAmount amount={campaign.raisedCop} />,
      delta: `${progress}% meta`,
      deltaColor: progress > 0 ? "lime" : "neutral",
    },
    {
      icon: RiFlagLine,
      label: "Meta propuesta",
      value: <CopAmount amount={campaign.goalCop} />,
      delta: `${campaign.budgetItems.length} ${campaign.budgetItems.length === 1 ? "rubro" : "rubros"}`,
      deltaColor: "neutral",
    },
    {
      icon: RiGroupLine,
      label: "Donantes",
      value: campaign.donorsCount.toLocaleString("es-CO"),
      delta:
        remainingCop > 0 ? (
          <>
            Faltan <CopAmount amount={remainingCop} />
          </>
        ) : (
          "Meta cubierta"
        ),
      deltaColor: remainingCop === 0 ? "lime" : "neutral",
    },
    {
      icon: RiTimeLine,
      label: "Plazo restante",
      value: `${campaign.daysLeft} ${campaign.daysLeft === 1 ? "día" : "días"}`,
      delta: `${campaign.paymentMilestones.length} entregables`,
      deltaColor: "neutral",
    },
  ];

  async function handleFinishCampaign() {
    if (!campaign || finishing) return;
    setFinishing(true);
    try {
      await finishCampaign(getClient(), campaign.id);
      await refreshCampaigns();
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo finalizar la campaña.",
      );
      throw cause;
    } finally {
      setFinishing(false);
    }
  }

  return (
    <PanelCampaignDetailLoading loading={false}>
      <div className="flex w-full flex-col gap-6">
        {/* Top toolbar: back navigation + primary campaign action */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ButtonLink
            href="/panel/campanas"
            variant="secondary"
            size="small"
            leadingIcon={RiArrowLeftLine}
          >
            Volver a campañas
          </ButtonLink>

          <div className="flex flex-wrap items-center gap-2">
            <InstagramCampaignButton campaign={campaign} />
            {campaign.status === "draft" ? (
              <ButtonLink
                href={`/panel/campanas/nueva?draft=${campaign.id}`}
                size="small"
              >
                Continuar solicitud
              </ButtonLink>
            ) : null}

            {campaign.status === "active" ? (
              <Button
                size="small"
                leadingIcon={finishing ? ButtonSpinner : undefined}
                aria-busy={finishing || undefined}
                onClick={() => setFinishDialogOpen(true)}
              >
                {finishing ? "Finalizando campaña" : "Finalizar campaña"}
              </Button>
            ) : null}
          </div>
        </div>

        {/* Title, metadata & status */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-title-1-medium text-text-primary">
              {campaign.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-regular text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <RiMapPinLine className="size-4 shrink-0" aria-hidden />
                {[campaign.address, campaign.location]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </div>
            {campaign.summary ? (
              <p className="max-w-3xl text-body-regular text-text-secondary">
                {campaign.summary}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <InstitutionCampaignPointsChip raisedCop={campaign.raisedCop} />
            <Chip
              variant="caption"
              color={campaignStatusColor(campaign.status)}
            >
              {CAMPAIGN_STATUS_LABEL[campaign.status]}
            </Chip>
          </div>
        </div>

        {/* Status reason, observations, appeal & documentation response */}
        <InstitutionCampaignStatusPanel key={campaign.id} campaign={campaign} />

        {/* Contract that holds the donations */}
        <InstitutionEscrowCard campaign={campaign} />

        {/* Key metrics */}
        <StatCards stats={stats} columns={4} />

        {/* Goal progress by milestone */}
        <InstitutionCampaignGoalChart campaign={campaign} />

        {/* Budget distribution Sankey chart */}
        <InstitutionCampaignBudgetChart campaign={campaign} />

        {/* Deliverables with their payments & documents */}
        <InstitutionCampaignPlanBreakdown campaign={campaign} />

        {error ? (
          <p className="text-body-regular text-text-error-primary" role="alert">
            {error}
          </p>
        ) : null}

        <AlertDialog
          isOpen={finishDialogOpen}
          onOpenChange={setFinishDialogOpen}
          variant="default"
          title="¿Finalizar esta campaña?"
          description="La campaña dejará de recibir donaciones. Después puedes subir la evidencia de los entregables que falten."
          confirmLabel="Finalizar campaña"
          pendingLabel="Finalizando campaña"
          cancelLabel="Cancelar"
          onConfirm={handleFinishCampaign}
        />
      </div>
    </PanelCampaignDetailLoading>
  );
}
