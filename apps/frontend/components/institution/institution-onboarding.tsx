"use client";

import { useState } from "react";
import { RiArrowRightLine, RiCheckLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { InstitutionFinanceQuiz } from "@/components/institution/institution-finance-quiz";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import {
  getCurrentOnboardingStep,
  getOnboardingPercent,
  isStepComplete,
  ONBOARDING_STEPS,
} from "@/lib/mock-session";
import { cx } from "@/utils/cx";

export function InstitutionOnboarding() {
  const { account, session, updateProgress } = useInstitutionSession();
  const [quizOpen, setQuizOpen] = useState(false);

  if (!account || !session || account.status === "approved") return null;

  const currentStep = getCurrentOnboardingStep(account.status, session.progress);
  const percent = getOnboardingPercent(account.status, session.progress);
  const current = ONBOARDING_STEPS.find((step) => step.id === currentStep);

  return (
    <section className="flex flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-2xl flex-col gap-1">
          <h2 className="text-title-2-medium text-text-primary">
            Guía para el Sello Renova
          </h2>
          <p className="text-body-regular text-text-secondary">
            Completa estos pasos para publicar campañas con Sello Renova.
          </p>
        </div>
        <p className="text-caption-1-semibold text-text-primary tabular-nums">
          {percent}% completado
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
        <div className="flex flex-col gap-4 rounded-2xl bg-background-secondary-default p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-caption-1-semibold text-text-secondary">
              Paso actual
            </p>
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
          (current.id === "seal" && !session.progress.sealSubmitted) ? (
            <ButtonLink
              href="/panel/fortalecimiento"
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

      <ol className="grid gap-2 sm:grid-cols-2">
        {ONBOARDING_STEPS.map((step, index) => {
          const complete = isStepComplete(
            step.id,
            account.status,
            session.progress,
          );
          const active = currentStep === step.id;

          return (
            <li
              key={step.id}
              className="flex items-center gap-3 rounded-2xl px-1 py-1"
            >
              <span
                className={cx(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-caption-1-semibold",
                  complete
                    ? "bg-accent-600 text-text-white"
                    : active
                      ? "bg-background-tertiary-default text-text-primary"
                      : "bg-background-tertiary-default text-text-tertiary",
                )}
              >
                {complete ? (
                  <RiCheckLine className="size-4" aria-hidden />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cx(
                  "text-body-medium",
                  complete || active ? "text-text-primary" : "text-text-tertiary",
                )}
              >
                {step.title}
              </span>
            </li>
          );
        })}
      </ol>

      <InstitutionFinanceQuiz
        isOpen={quizOpen}
        onOpenChange={setQuizOpen}
        onPassed={() => updateProgress({ financePassed: true })}
      />
    </section>
  );
}
