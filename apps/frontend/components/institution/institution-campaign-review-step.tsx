"use client";

import type { ReactNode } from "react";
import { RiEditLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { FormSection } from "@/components/base/form/form-section";
import { CopAmount } from "@/components/institution/cop-amount";
import { useMunicipalities } from "@/hooks/use-municipalities";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  getFilledItems,
  sumAmountCop,
  type CampaignDraft,
  type CampaignWizardStepId,
} from "@/lib/campaigns";
import { getDepartmentName } from "@/lib/colombia-departments";

function ReviewRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:grid sm:grid-cols-[180px_1fr] sm:items-baseline sm:gap-4">
      <dt className="text-body-2-regular text-text-secondary">{label}</dt>
      <dd className="min-w-0 text-body-medium break-words text-text-primary">
        {value}
      </dd>
    </div>
  );
}

export function InstitutionCampaignReviewStep({
  draft,
  onEditStep,
}: {
  draft: CampaignDraft;
  onEditStep?: (stepId: CampaignWizardStepId) => void;
}) {
  const budgetItems = getFilledItems(draft.budgetItems);
  const milestones = getFilledItems(draft.paymentMilestones);

  const { data: municipalities } = useMunicipalities();
  const department = getDepartmentName(draft.departmentCode);
  const city = municipalities?.find(
    (item) => item.code === draft.municipalityCode,
  )?.name;

  const editButton = (stepId: CampaignWizardStepId) =>
    onEditStep ? (
      <Button
        type="button"
        variant="ghost"
        size="small"
        leadingIcon={RiEditLine}
        onClick={() => onEditStep(stepId)}
      >
        Editar
      </Button>
    ) : null;

  return (
    <div className="flex flex-col gap-7">
      <FormSection title="Tu proyecto" action={editButton("project")}>
        <dl className="divide-y divide-separator-border">
          <ReviewRow label="Nombre" value={draft.title} />
          <ReviewRow
            label="Descripción"
            value={
              <span className="font-normal text-text-primary">
                {draft.summary}
              </span>
            }
          />
          <ReviewRow
            label="Ubicación"
            value={[city, department === city ? "" : department]
              .filter(Boolean)
              .join(", ")}
          />
          <ReviewRow label="Dirección" value={draft.address} />
        </dl>
        {draft.imageUrl ? (
          <div className="overflow-hidden rounded-2xl bg-background-secondary-default">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img
              src={draft.imageUrl}
              alt="Foto del proyecto"
              className="aspect-[16/9] max-h-60 w-full object-cover"
            />
          </div>
        ) : null}
      </FormSection>

      <FormSection divided title="El dinero" action={editButton("money")}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl bg-background-secondary-default px-4 py-3">
          <span className="text-body-2-medium text-text-secondary">
            Meta total · {draft.daysLeft} días
          </span>
          <span className="text-headline-semibold text-text-primary tabular-nums">
            <CopAmount amount={sumAmountCop(budgetItems)} />
          </span>
        </div>

        <ul className="divide-y divide-separator-border">
          {budgetItems.map((item, index) => (
            <li
              key={`budget-${index}`}
              className="flex items-start justify-between gap-4 py-2.5 text-body-regular text-text-primary"
            >
              <span>{item.title}</span>
              <span className="shrink-0 font-medium tabular-nums">
                <CopAmount amount={item.amountCop} />
              </span>
            </li>
          ))}
        </ul>

        <ul className="divide-y divide-separator-border">
          {draft.supportingDocuments.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-body-regular"
            >
              <span className="font-medium text-text-primary">{item.name}</span>
              <span className="text-caption-1-regular text-text-secondary">
                {CAMPAIGN_DOCUMENT_KIND_LABEL[item.kind]}
              </span>
            </li>
          ))}
        </ul>
      </FormSection>

      <FormSection
        divided
        title="Entregables y pagos"
        action={editButton("results")}
      >
        <ul className="divide-y divide-separator-border">
          {milestones.map((item, index) => (
            <li
              key={`milestone-${index}`}
              className="flex items-start justify-between gap-4 py-2.5 text-body-regular text-text-primary"
            >
              <span>
                <span className="mr-2 text-caption-1-medium text-text-secondary tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item.title}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                <CopAmount amount={item.amountCop} />
              </span>
            </li>
          ))}
        </ul>
      </FormSection>
    </div>
  );
}
