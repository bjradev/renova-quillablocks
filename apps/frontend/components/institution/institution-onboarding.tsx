"use client";

import { useState } from "react";
import { RiArrowRightLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { InstitutionFinanceQuiz } from "@/components/institution/institution-finance-quiz";
import { useOnboarding } from "@/hooks/use-onboarding";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import {
  getCurrentOnboardingStep,
  getOnboardingPercent,
  isStepComplete,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { cx } from "@/utils/cx";

export function InstitutionOnboarding() {
  const { account, session } = useInstitutionSession();
  const { submitQuiz } = useOnboarding();
  const [quizOpen, setQuizOpen] = useState(false);

  if (!account || !session || account.status === "approved") return null;

  const currentStep = getCurrentOnboardingStep(account.status, session.progress);
  const percent = getOnboardingPercent(account.status, session.progress);
  const current = ONBOARDING_STEPS.find((step) => step.id === currentStep);
  const completedCount = ONBOARDING_STEPS.filter((step) =>
    isStepComplete(step.id, account.status, session.progress),
  ).length;

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-title-2-medium text-text-primary">
            Siguiente paso
          </h2>
          <p className="text-body-regular text-text-secondary">
            {completedCount} de {ONBOARDING_STEPS.length} pasos listos
          </p>
        </div>
        <p className="text-caption-1-semibold text-text-primary tabular-nums">
          {percent}%
        </p>
      </div>

      <div className="flex gap-1" aria-hidden>
        {ONBOARDING_STEPS.map((step) => (
          <span
            key={step.id}
            className={cx(
              "h-1.5 flex-1 rounded-full",
              isStepComplete(step.id, account.status, session.progress)
                ? "bg-accent-600"
                : "bg-background-tertiary-default",
            )}
          />
        ))}
      </div>

      {current ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-headline-semibold text-text-primary">
              {current.title}
            </h3>
            <p className="text-body-regular text-text-secondary">
              {current.description}
            </p>
          </div>
          {current.id === "finance" ? (
            <Button
              trailingIcon={RiArrowRightLine}
              className="w-fit shrink-0"
              onClick={() => setQuizOpen(true)}
            >
              Evaluar
            </Button>
          ) : null}
          {current.id === "strengthening" ||
          current.id === "responsible" ||
          (current.id === "seal" && !session.progress.sealSubmitted) ? (
            <ButtonLink
              href={
                current.id === "strengthening"
                  ? "/panel/fortalecimiento"
                  : "/panel/sello"
              }
              trailingIcon={RiArrowRightLine}
              className="w-fit shrink-0"
            >
              {current.id === "seal" ? "Enviar a revisión" : "Continuar"}
            </ButtonLink>
          ) : null}
          {current.id === "seal" && session.progress.sealSubmitted ? (
            <p className="text-body-medium text-text-secondary">En revisión</p>
          ) : null}
        </div>
      ) : null}

      <InstitutionFinanceQuiz
        isOpen={quizOpen}
        onOpenChange={setQuizOpen}
        onGrade={submitQuiz}
      />
    </section>
  );
}
