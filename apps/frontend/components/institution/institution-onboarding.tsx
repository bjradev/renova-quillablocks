"use client";

import { useState } from "react";
import { RiArrowRightLine, RiCheckLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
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

  return (
    <section className="flex flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-title-2-medium text-text-primary">
          Completa la aprobación
        </h2>
        <p className="text-body-regular text-text-secondary">
          Renova necesita confirmar que tu equipo sabe gestionar fondos, terminar
          el fortalecimiento y pasar la revisión del Sello Renova.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption-1-medium text-text-secondary">Progreso</p>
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
      </div>

      <ol className="flex flex-col gap-2">
        {ONBOARDING_STEPS.map((step, index) => {
          const complete = isStepComplete(
            step.id,
            account.status,
            session.progress,
          );
          const current = currentStep === step.id;

          return (
            <li
              key={step.id}
              className={cx(
                "flex items-start gap-3 rounded-2xl p-3",
                current && "bg-background-secondary-default",
              )}
            >
              <span
                className={cx(
                  "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-caption-1-semibold",
                  complete
                    ? "bg-accent-600 text-white"
                    : "bg-background-tertiary-default text-text-secondary",
                )}
              >
                {complete ? (
                  <RiCheckLine className="size-4" aria-hidden />
                ) : (
                  index + 1
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3
                      className={cx(
                        "text-body-medium text-text-primary",
                        complete && "text-text-tertiary line-through",
                      )}
                    >
                      {step.title}
                    </h3>
                    <p className="text-body-regular text-text-secondary">
                      {step.description}
                    </p>
                  </div>
                  {current && step.id === "finance" ? (
                    <Button
                      size="small"
                      trailingIcon={RiArrowRightLine}
                      className="w-fit shrink-0"
                      onClick={() => setQuizOpen(true)}
                    >
                      Evaluar
                    </Button>
                  ) : null}
                  {current && step.id === "strengthening" ? (
                    <ButtonLink
                      href="/panel/fortalecimiento"
                      size="small"
                      trailingIcon={RiArrowRightLine}
                      className="w-fit shrink-0"
                    >
                      Continuar
                    </ButtonLink>
                  ) : null}
                  {current && step.id === "seal" && session.progress.sealSubmitted ? (
                    <Chip variant="caption" color="yellow" className="w-fit shrink-0">
                      En revisión
                    </Chip>
                  ) : null}
                  {current && step.id === "seal" && !session.progress.sealSubmitted ? (
                    <ButtonLink
                      href="/panel/fortalecimiento"
                      size="small"
                      trailingIcon={RiArrowRightLine}
                      className="w-fit shrink-0"
                    >
                      Enviar
                    </ButtonLink>
                  ) : null}
                </div>
              </div>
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
