"use client";

import type { ReactNode } from "react";
import { CopAmount } from "@/components/institution/cop-amount";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  formatActivityDate,
  formatCampaignLocation,
  type CampaignDraft,
} from "@/lib/campaigns";

function ReviewBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-background-secondary-default p-4">
      <h3 className="text-body-medium text-text-primary">{title}</h3>
      {children}
    </section>
  );
}

export function InstitutionCampaignReviewStep({
  draft,
}: {
  draft: CampaignDraft;
}) {
  const budgetItems = draft.budgetItems.filter(
    (item) => item.title.trim() && item.amountCop > 0,
  );
  const deliverables = draft.deliverables.map((item) => item.trim()).filter(Boolean);
  const milestones = draft.paymentMilestones.filter(
    (item) => item.title.trim() && item.amountCop > 0,
  );

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <ReviewBlock title="Tu proyecto">
        <p className="text-body-medium text-text-primary">{draft.title}</p>
        <p className="text-body-regular text-text-secondary">{draft.summary}</p>
        <p className="text-body-regular text-text-secondary">
          {formatCampaignLocation(draft)}
        </p>
        {draft.activityDate ? (
          <p className="text-body-regular text-text-secondary">
            Fecha prevista: {formatActivityDate(draft.activityDate)}
          </p>
        ) : null}
        <p className="text-body-regular text-text-secondary">
          {draft.impactHighlight}
        </p>
        {draft.imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img
              src={draft.imageUrl}
              alt="Foto del proyecto"
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />
          </>
        ) : null}
      </ReviewBlock>
      <ReviewBlock title="El dinero">
        <p className="text-body-medium text-text-primary tabular-nums">
          <CopAmount amount={draft.goalCop} /> · {draft.daysLeft} días
        </p>
        <ul className="flex flex-col gap-1">
          {budgetItems.map((item, index) => (
            <li
              key={`budget-${index}`}
              className="flex items-start justify-between gap-3 text-body-regular text-text-secondary"
            >
              <span>{item.title}</span>
              <span className="shrink-0 tabular-nums text-text-primary">
                <CopAmount amount={item.amountCop} />
              </span>
            </li>
          ))}
        </ul>
      </ReviewBlock>
      <ReviewBlock title="Resultados y pagos">
        <ul className="flex flex-col gap-1">
          {deliverables.map((item) => (
            <li key={item} className="text-body-regular text-text-secondary">
              {item}
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-1">
          {milestones.map((item, index) => (
            <li
              key={`milestone-${index}`}
              className="flex items-start justify-between gap-3 text-body-regular text-text-secondary"
            >
              <span>
                {index + 1}. {item.title}
              </span>
              <span className="shrink-0 tabular-nums text-text-primary">
                <CopAmount amount={item.amountCop} />
              </span>
            </li>
          ))}
        </ul>
      </ReviewBlock>
      <ReviewBlock title="Documentos">
        <ul className="flex flex-col gap-1">
          {draft.supportingDocuments.map((item, index) => (
            <li
              key={`${item.kind}-${item.name}-${index}`}
              className="text-body-regular text-text-secondary"
            >
              {CAMPAIGN_DOCUMENT_KIND_LABEL[item.kind]}: {item.name}
            </li>
          ))}
        </ul>
      </ReviewBlock>
    </section>
  );
}
