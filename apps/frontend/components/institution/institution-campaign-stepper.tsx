"use client";

import {
  RiCheckLine,
  RiCoinsLine,
  RiFileList3Line,
  RiFlagLine,
  RiPlantLine,
} from "@remixicon/react";
import type { CampaignWizardStepId } from "@/lib/campaigns";
import { cx } from "@/utils/cx";

const STEP_META: Record<
  CampaignWizardStepId,
  { shortTitle: string; icon: typeof RiPlantLine }
> = {
  project: { shortTitle: "Proyecto", icon: RiPlantLine },
  money: { shortTitle: "Presupuesto", icon: RiCoinsLine },
  results: { shortTitle: "Entregables", icon: RiFlagLine },
  review: { shortTitle: "Revisión", icon: RiFileList3Line },
};

export interface InstitutionCampaignStepperProps {
  steps: ReadonlyArray<{
    id: CampaignWizardStepId;
    title: string;
    description: string;
  }>;
  stepIndex: number;
  disabled?: boolean;
  onSelectStep: (index: number) => void;
}

export function InstitutionCampaignStepper({
  steps,
  stepIndex,
  disabled = false,
  onSelectStep,
}: InstitutionCampaignStepperProps) {
  const current = steps[stepIndex];

  return (
    <div className="flex flex-col gap-5 border-b border-separator-border pb-6">
      <nav aria-label="Pasos de la campaña">
        <div className="flex flex-col gap-2.5 sm:hidden">
          <div className="flex items-center justify-between gap-3">
            <span className="text-caption-1-semibold text-accent-700">
              Paso {stepIndex + 1} de {steps.length}
            </span>
            <span className="text-caption-1-medium text-text-secondary">
              {current?.title}
            </span>
          </div>
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((item, index) => (
              <span
                key={item.id}
                className={cx(
                  "h-1 flex-1 rounded-full transition-colors duration-200",
                  index <= stepIndex
                    ? "bg-accent-600"
                    : "bg-background-tertiary-default",
                )}
              />
            ))}
          </div>
        </div>

        <ol className="hidden grid-cols-4 gap-3 sm:grid">
          {steps.map((item, index) => {
            const meta = STEP_META[item.id];
            const Icon = meta.icon;
            const isCompleted = index < stepIndex;
            const isCurrent = index === stepIndex;
            const canJump = isCompleted && !disabled;

            const content = (
              <>
                <span
                  className={cx(
                    "flex items-center gap-1.5 text-caption-1-medium transition-colors duration-150",
                    isCurrent
                      ? "text-text-primary"
                      : isCompleted
                        ? "text-text-secondary group-hover:text-text-primary"
                        : "text-text-tertiary",
                  )}
                >
                  <span
                    className={cx(
                      "flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-150",
                      isCompleted
                        ? "bg-accent-600 text-text-white"
                        : isCurrent
                          ? "bg-accent-100 text-accent-700"
                          : "bg-background-secondary-default text-foreground-icon-tertiary",
                    )}
                  >
                    {isCompleted ? (
                      <RiCheckLine className="size-3.5" aria-hidden />
                    ) : (
                      <Icon className="size-3" aria-hidden />
                    )}
                  </span>
                  <span className="truncate">{meta.shortTitle}</span>
                </span>
                <span
                  aria-hidden
                  className={cx(
                    "h-1 w-full rounded-full transition-colors duration-200",
                    isCompleted || isCurrent
                      ? "bg-accent-600"
                      : "bg-background-tertiary-default",
                  )}
                />
              </>
            );

            return (
              <li key={item.id} className="min-w-0">
                {canJump ? (
                  <button
                    type="button"
                    onClick={() => onSelectStep(index)}
                    className="group flex w-full cursor-pointer flex-col gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring"
                  >
                    {content}
                  </button>
                ) : (
                  <div
                    aria-current={isCurrent ? "step" : undefined}
                    className="flex flex-col gap-2"
                  >
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {current ? (
        <div className="flex flex-col gap-1">
          <h2 className="text-title-2-semibold text-text-primary">
            {current.title}
          </h2>
          <p className="text-body-regular text-text-secondary">
            {current.description}
          </p>
        </div>
      ) : null}
    </div>
  );
}
