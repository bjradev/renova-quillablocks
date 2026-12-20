"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Chip } from "@/components/base/badges/chip";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelStrengtheningLoading } from "@/components/loading/panel-strengthening-loading";
import { usePageReady } from "@/hooks/use-page-ready";
import { waitForPaint } from "@/lib/wait-for-paint";

const STRENGTHENING_MODULES = [
  {
    title: "Marketing digital",
    description: "Cómo presentar la causa y convocar donantes con claridad.",
  },
  {
    title: "Formulación de proyectos",
    description: "Meta, presupuesto, entregables e hitos de pago.",
  },
  {
    title: "Contabilidad",
    description: "Registro de ingresos, gastos y soportes de cada movimiento.",
  },
] as const;

export function InstitutionStrengthening() {
  const { ready, account, session, updateProgress } = useInstitutionSession();
  const pageReady = usePageReady(ready);
  const [pending, setPending] = useState(false);
  if (!account || !session) return <PanelStrengtheningLoading loading />;

  const financeReady = session.progress.financePassed;
  const completed = session.progress.strengtheningCompleted;

  return (
    <PanelStrengtheningLoading loading={!pageReady}>
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Fortalecimiento</h1>
        <p className="text-body-regular text-text-secondary">
          Módulos de Renova para preparar a la institución antes de pedir fondos.
        </p>
      </div>

      {!financeReady ? (
        <InstitutionLockedNotice
          title="Primero completa la evaluación de fondos"
          description="El fortalecimiento se abre cuando demuestras conocimientos de finanzas y gestión de donaciones."
          href="/panel"
          action="Ir al onboarding"
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {STRENGTHENING_MODULES.map((module) => (
              <li
                key={module.title}
                className="rounded-3xl border border-border-button-default bg-background-primary-default p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-headline-semibold text-text-primary">
                      {module.title}
                    </h2>
                    <p className="text-body-regular text-text-secondary">
                      {module.description}
                    </p>
                  </div>
                  <Chip variant="caption" color={completed ? "lime" : "soft"}>
                    {completed ? "Completado" : "Pendiente"}
                  </Chip>
                </div>
              </li>
            ))}
          </ul>
          {!completed ? (
            <Button
              className="w-fit"
              leadingIcon={pending ? ButtonSpinner : undefined}
              aria-busy={pending || undefined}
              onClick={() => {
                if (pending) return;
                setPending(true);
                void waitForPaint().then(() => {
                  updateProgress({ strengtheningCompleted: true });
                });
              }}
            >
              {pending ? "Guardando avance" : "Marcar módulos como completados"}
            </Button>
          ) : account.status !== "approved" && !session.progress.sealSubmitted ? (
            <Button
              className="w-fit"
              leadingIcon={pending ? ButtonSpinner : undefined}
              aria-busy={pending || undefined}
              onClick={() => {
                if (pending) return;
                setPending(true);
                void waitForPaint().then(() => {
                  updateProgress({ sealSubmitted: true });
                });
              }}
            >
              {pending ? "Enviando a revisión" : "Enviar a revisión del Sello Renova"}
            </Button>
          ) : null}
        </>
      )}
    </div>
    </PanelStrengtheningLoading>
  );
}
