"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import {
  RiFlagLine,
  RiMapPinLine,
  RiMoneyDollarCircleLine,
  RiTimeLine,
} from "@remixicon/react";
import {
  StatCards,
  type Stat,
} from "@/components/application/dashboard/stat-cards";
import { PrivateFileButton } from "@/components/admin/private-file-button";
import { ReviewNotesForm } from "@/components/admin/review-notes-form";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { InstitutionCampaignBudgetChart } from "@/components/institution/institution-campaign-budget-chart";
import { CampaignReviewHistory } from "@/components/institution/institution-campaign-review-form";
import { CopAmount } from "@/components/institution/cop-amount";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import {
  useChainTransaction,
  type ChainStep,
} from "@/hooks/use-chain-transaction";
import { isCampaignPendingReview, reviewCampaign } from "@/lib/admin-api";
import { approveCampaign } from "@/lib/campaign-api";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  type Campaign,
} from "@/lib/campaigns";

const STEP_LABEL: Record<ChainStep, string> = {
  preparing: "Preparando el fondo",
  signing: "Esperando tu firma",
  confirming: "Confirmando en la red",
};

/** Aprobar firma el fondo protegido; la campaña se publica cuando queda en la red. */
export function ReviewCampaignItem({ campaign }: { campaign: Campaign }) {
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const { run, step } = useChainTransaction();
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [decision, setDecision] = useState<
    "changes_requested" | "rejected" | null
  >(null);
  const inReview = campaign.status === "in_review";
  const pendingReview = isCampaignPendingReview(campaign);
  const responses = campaign.reviewDecision?.responses ?? [];
  const documents = [
    ...campaign.supportingDocuments,
    ...responses.flatMap((response) => response.documents),
  ].filter(
    (file, index, all) => all.findIndex((item) => item.id === file.id) === index,
  );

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

  const stats: Stat[] = [
    {
      icon: RiFlagLine,
      label: "Meta propuesta",
      value: <CopAmount amount={campaign.goalCop} />,
      delta: `${campaign.budgetItems.length} ${campaign.budgetItems.length === 1 ? "rubro" : "rubros"}`,
      deltaColor: "neutral",
    },
    {
      icon: RiMoneyDollarCircleLine,
      label: "Entregables",
      value: String(campaign.paymentMilestones.length),
      delta: `${documents.length} ${documents.length === 1 ? "documento" : "documentos"}`,
      deltaColor: "neutral",
    },
    {
      icon: RiTimeLine,
      label: "Plazo",
      value: `${campaign.daysLeft} ${campaign.daysLeft === 1 ? "día" : "días"}`,
      delta: campaign.institution.name,
      deltaColor: "neutral",
    },
    {
      icon: RiMapPinLine,
      label: "Ubicación",
      value: campaign.location,
      delta: campaign.address ?? "Sin dirección exacta",
      deltaColor: "neutral",
    },
  ];

  return (
    <article className="flex flex-col gap-6">
      {pendingReview && !decision ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {inReview ? (
            <>
              <Button
                variant="secondary"
                size="small"
                disabled={step !== null}
                onClick={() => setDecision("rejected")}
              >
                Rechazar
              </Button>
              <Button
                variant="secondary"
                size="small"
                disabled={step !== null}
                onClick={() => setDecision("changes_requested")}
              >
                Devolver
              </Button>
            </>
          ) : null}
          <Button
            size="small"
            leadingIcon={step ? ButtonSpinner : undefined}
            aria-busy={Boolean(step) || undefined}
            onClick={() => void approve()}
          >
            {step ? STEP_LABEL[step] : "Aprobar y firmar"}
          </Button>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-title-1-medium text-text-primary">
            {campaign.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-regular text-text-secondary">
            <span>{campaign.institution.name}</span>
            <span className="inline-flex items-center gap-1.5">
              <RiMapPinLine className="size-4 shrink-0" aria-hidden />
              {[campaign.address, campaign.location].filter(Boolean).join(", ")}
            </span>
          </div>
          {campaign.summary ? (
            <p className="max-w-3xl text-body-regular text-text-secondary">
              {campaign.summary}
            </p>
          ) : null}
        </div>
        <Chip
          variant="caption"
          color={
            pendingReview && campaign.status === "active"
              ? "yellow"
              : campaignStatusColor(campaign.status)
          }
        >
          {pendingReview && campaign.status === "active"
            ? "Activa sin fondo"
            : CAMPAIGN_STATUS_LABEL[campaign.status]}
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

      <StatCards stats={stats} columns={4} />

      <InstitutionCampaignBudgetChart campaign={campaign} />

      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-headline-semibold text-text-primary">
            Entregables y pagos
          </h2>
          <span className="text-caption-1-medium text-text-tertiary tabular-nums">
            Total <CopAmount amount={campaign.goalCop} />
          </span>
        </div>
        <ol className="flex flex-col gap-2">
          {campaign.paymentMilestones.map((item, index) => {
            const share =
              campaign.goalCop > 0
                ? Math.round((item.amountCop / campaign.goalCop) * 100)
                : 0;
            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl bg-background-secondary-default p-3.5"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-body-medium text-text-primary">
                    {index + 1}. {item.title}
                  </span>
                  <span className="text-caption-1-medium text-text-tertiary tabular-nums">
                    {share}% de la meta
                  </span>
                </div>
                <span className="shrink-0 text-body-medium text-text-primary tabular-nums">
                  <CopAmount amount={item.amountCop} />
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {documents.length > 0 ? (
        <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <h2 className="text-headline-semibold text-text-primary">
            Soportes del presupuesto
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-3">
            {documents.map((file) => (
              <li key={file.id} className="min-w-0">
                <PrivateFileButton file={file} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {campaign.reviewDecision?.reason ? (
        <section className="flex flex-col gap-2 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <h2 className="text-headline-semibold text-text-primary">
            Observación previa
          </h2>
          <p className="text-body-medium text-text-primary">
            {campaign.reviewDecision.reason}
          </p>
          {campaign.reviewDecision.details ? (
            <p className="text-body-regular text-text-secondary">
              {campaign.reviewDecision.details}
            </p>
          ) : null}
        </section>
      ) : null}

      <CampaignReviewHistory responses={responses} />

      {decision ? (
        <ReviewNotesForm
          key={decision}
          withReason
          label={
            decision === "rejected"
              ? "Por qué no puede continuar"
              : "Qué debe corregir la organización"
          }
          placeholder="Ej. La cotización no incluye el valor del transporte."
          submitLabel={
            decision === "rejected" ? "Rechazar campaña" : "Devolver campaña"
          }
          onCancel={() => setDecision(null)}
          onSubmit={async ({ reason, notes }) => {
            await reviewCampaign(getClient(), campaign.id, {
              decision,
              reason,
              details: notes,
            });
            await refreshCampaigns();
          }}
        />
      ) : null}
    </article>
  );
}
