"use client";

import {
  RiCheckboxCircleLine,
  RiFileTextLine,
  RiFlag2Line,
  RiMoneyDollarCircleLine,
} from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionFileCard } from "@/components/institution/institution-file-card";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  formatActivityDate,
  formatCurrencyCop,
  type Campaign,
} from "@/lib/campaigns";
import { downloadCampaignDocumentFile } from "@/lib/institution-template-file";

const FILE_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3";

function milestoneCoverageStatus(campaign: Campaign) {
  let remaining = campaign.raisedCop;
  return campaign.paymentMilestones.map((milestone, index) => {
    const isLast = index === campaign.paymentMilestones.length - 1;
    const funded = remaining >= milestone.amountCop && milestone.amountCop > 0;
    remaining = Math.max(0, remaining - milestone.amountCop);

    if (campaign.status === "completed" && funded) {
      return { id: milestone.id, label: "Liberado", color: "lime" as const };
    }
    if (campaign.status === "awaiting_evidence" && funded && !isLast) {
      return { id: milestone.id, label: "Liberado", color: "lime" as const };
    }
    if (funded) {
      return { id: milestone.id, label: "Cubierto", color: "cyan" as const };
    }
    return { id: milestone.id, label: "Pendiente", color: "neutral" as const };
  });
}

export function InstitutionCampaignPlanBreakdown({
  campaign,
}: {
  campaign: Campaign;
}) {
  const milestoneStates = milestoneCoverageStatus(campaign);
  const hasSupportingDocs = campaign.supportingDocuments.length > 0;
  const hasEvidence = campaign.evidence.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Payment milestones */}
        <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RiMoneyDollarCircleLine
                className="size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <h2 className="text-headline-semibold text-text-primary">
                Hitos de pago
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
              const state = milestoneStates[index];
              return (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-background-secondary-default p-3.5"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-body-medium text-text-primary">
                      {index + 1}. {item.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-caption-1-medium text-text-tertiary tabular-nums">
                        {share}% de la meta
                      </span>
                      {state ? (
                        <Chip variant="caption" color={state.color}>
                          {state.label}
                        </Chip>
                      ) : null}
                    </div>
                  </div>
                  <span className="shrink-0 text-body-medium text-text-primary tabular-nums">
                    <CopAmount amount={item.amountCop} />
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Deliverables */}
        <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RiFlag2Line
                className="size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <h2 className="text-headline-semibold text-text-primary">
                Entregables comprometidos
              </h2>
            </div>
            <span className="text-caption-1-medium text-text-tertiary tabular-nums">
              {campaign.deliverables.length}{" "}
              {campaign.deliverables.length === 1 ? "entregable" : "entregables"}
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            {campaign.deliverables.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-2.5 rounded-2xl bg-background-secondary-default p-3.5 text-body-regular text-text-primary"
              >
                <RiCheckboxCircleLine
                  className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span>{item.title}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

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
                        onDownload={() =>
                          downloadCampaignDocumentFile({
                            fileName: doc.name,
                            campaignTitle: campaign.title,
                            category,
                            details: [
                              `Organización: ${campaign.institution.name}`,
                              `Ubicación: ${campaign.location}`,
                              `Meta total: ${formatCurrencyCop(campaign.goalCop)}`,
                              `Cargado: ${formatActivityDate(doc.uploadedAt.slice(0, 10))}`,
                              ...campaign.budgetItems.map(
                                (item) =>
                                  `Rubro: ${item.title} (${formatCurrencyCop(item.amountCop)})`,
                              ),
                            ],
                          })
                        }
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
                Evidencias de cierre
              </p>
              <ul className={FILE_GRID}>
                {campaign.evidence.map((item) => (
                  <li key={item.id} className="min-w-0">
                    <InstitutionFileCard
                      fileName={item.name}
                      meta={`${formatFileSize(item.size)} · Evidencia de cierre`}
                      onDownload={() =>
                        downloadCampaignDocumentFile({
                          fileName: item.name,
                          campaignTitle: campaign.title,
                          category: "Evidencia de cierre",
                          details: [
                            `Organización: ${campaign.institution.name}`,
                            `Ubicación: ${campaign.location}`,
                            `Recaudado: ${formatCurrencyCop(campaign.raisedCop)}`,
                            `Cargado: ${formatActivityDate(item.uploadedAt.slice(0, 10))}`,
                          ],
                        })
                      }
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
