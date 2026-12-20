"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import {
  RiFileTextLine,
  RiMoneyDollarCircleLine,
} from "@remixicon/react";
import { openStoredFile } from "@/lib/campaign-api";
import { Chip } from "@/components/base/badges/chip";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionMilestoneEvidence } from "@/components/institution/institution-milestone-evidence";
import { InstitutionFileCard } from "@/components/institution/institution-file-card";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  getMilestoneState,
  type Campaign,
} from "@/lib/campaigns";

const FILE_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3";

export function InstitutionCampaignPlanBreakdown({
  campaign,
}: {
  campaign: Campaign;
}) {
  const { getClient } = usePollar();
  const [error, setError] = useState<string | null>(null);
  const hasSupportingDocs = campaign.supportingDocuments.length > 0;
  const hasEvidence = campaign.evidence.length > 0;

  async function download(fileId: string) {
    setError(null);
    try {
      await openStoredFile(getClient(), fileId);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No pudimos abrir el archivo.",
      );
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Cada entregable con su pago */}
      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RiMoneyDollarCircleLine
              className="size-5 shrink-0 text-foreground-icon-secondary"
              aria-hidden
            />
            <h2 className="text-headline-semibold text-text-primary">
              Entregables y pagos
            </h2>
          </div>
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
            const state = getMilestoneState(item);
            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-body-medium text-text-primary">
                      {index + 1}. {item.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-caption-1-medium text-text-tertiary tabular-nums">
                        {share}% de la meta
                      </span>
                      <Chip variant="caption" color={state.color}>
                        {state.label}
                      </Chip>
                    </div>
                  </div>
                  <span className="shrink-0 text-body-medium text-text-primary tabular-nums">
                    <CopAmount amount={item.amountCop} />
                  </span>
                </div>
                <InstitutionMilestoneEvidence
                  campaign={campaign}
                  milestone={item}
                />
              </li>
            );
          })}
        </ol>
      </section>

      {/* Supporting documents & closure evidence using shared file cards */}
      {hasSupportingDocs || hasEvidence ? (
        <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RiFileTextLine
                className="size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <h2 className="text-headline-semibold text-text-primary">
                Documentos y evidencias
              </h2>
            </div>
            <span className="text-caption-1-medium text-text-tertiary">
              Haz clic en un archivo para descargarlo
            </span>
          </div>

          {error ? (
            <p
              className="text-body-regular text-text-error-primary"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          {hasSupportingDocs ? (
            <div className="flex flex-col gap-2.5">
              <p className="text-caption-1-semibold text-text-secondary">
                Documentos de respaldo
              </p>
              <ul className={FILE_GRID}>
                {campaign.supportingDocuments.map((doc) => {
                  const category = CAMPAIGN_DOCUMENT_KIND_LABEL[doc.kind];
                  return (
                    <li key={doc.id} className="min-w-0">
                      <InstitutionFileCard
                        fileName={doc.name}
                        meta={`${formatFileSize(doc.size)} · ${category}`}
                        onDownload={() => void download(doc.id)}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {hasEvidence ? (
            <div className="flex flex-col gap-2.5">
              <p className="text-caption-1-semibold text-text-secondary">
                Evidencias de los entregables
              </p>
              <ul className={FILE_GRID}>
                {campaign.evidence.map((item) => (
                  <li key={item.id} className="min-w-0">
                    <InstitutionFileCard
                      fileName={item.name}
                      meta={`${formatFileSize(item.size)} · ${item.sha256 ? `Huella ${item.sha256.slice(0, 8)}…` : "Evidencia"}`}
                      onDownload={() => void download(item.id)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
