"use client";

import { Chip } from "@/components/base/badges/chip";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  formatCurrencyCop,
  type Campaign,
} from "@/lib/campaigns";

export function CampaignPlan({ campaign }: { campaign: Campaign }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-body-semibold text-text-primary">Plan de la campaña</h3>
        <Chip variant="caption" color={campaignStatusColor(campaign.status)}>
          {CAMPAIGN_STATUS_LABEL[campaign.status]}
        </Chip>
      </div>

      <section className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
        <h4 className="text-body-medium text-text-primary">Presupuesto</h4>
        <ul className="flex flex-col gap-2">
          {campaign.budgetItems.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 text-body-regular text-text-secondary"
            >
              <span>{item.title}</span>
              <span className="shrink-0 tabular-nums text-text-primary">
                {formatCurrencyCop(item.amountCop)}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-caption-1-semibold text-text-primary tabular-nums">
          Total {formatCurrencyCop(campaign.goalCop)}
        </p>
      </section>

      <section className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
        <h4 className="text-body-medium text-text-primary">Entregables</h4>
        <ul className="flex flex-col gap-2">
          {campaign.deliverables.map((item) => (
            <li key={item.id} className="text-body-regular text-text-secondary">
              {item.title}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
        <h4 className="text-body-medium text-text-primary">Hitos de pago</h4>
        <ol className="flex flex-col gap-2">
          {campaign.paymentMilestones.map((item, index) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 text-body-regular text-text-secondary"
            >
              <span>
                {index + 1}. {item.title}
              </span>
              <span className="shrink-0 tabular-nums text-text-primary">
                {formatCurrencyCop(item.amountCop)}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {campaign.supportingDocuments.length > 0 ? (
        <section className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
          <h4 className="text-body-medium text-text-primary">Documentos de respaldo</h4>
          <ul className="flex flex-col gap-1">
            {campaign.supportingDocuments.map((item) => (
              <li key={item.id} className="text-body-regular text-text-secondary">
                {CAMPAIGN_DOCUMENT_KIND_LABEL[item.kind]}: {item.name} ·{" "}
                {formatFileSize(item.size)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {campaign.evidence.length > 0 ? (
        <section className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
          <h4 className="text-body-medium text-text-primary">Evidencia</h4>
          <ul className="flex flex-col gap-1">
            {campaign.evidence.map((item) => (
              <li key={item.id} className="text-body-regular text-text-secondary">
                {item.name}
              </li>
            ))}
          </ul>
        </section>
      ) : campaign.status === "awaiting_evidence" ? (
        <p className="text-body-regular text-text-secondary">
          Esta campaña finalizó y debe cargar su evidencia.
        </p>
      ) : null}
    </div>
  );
}
