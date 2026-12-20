"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

const MODULES = [
  "Marketing digital",
  "Formulación de proyectos",
  "Contabilidad",
] as const;

function PanelStrengtheningFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Fortalecimiento</h1>
        <p className="text-body-regular text-text-secondary">
          Módulos de Renova para preparar a la institución antes de pedir fondos.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {MODULES.map((title) => (
          <li
            key={title}
            className="rounded-3xl border border-border-button-default bg-background-primary-default p-5"
          >
            <h2 className="text-headline-semibold text-text-primary">{title}</h2>
            <p className="text-body-regular text-text-secondary">
              Contenido del módulo de fortalecimiento institucional.
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PanelStrengtheningFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-28 rounded-3xl bg-background-secondary-default" />
      <div className="h-28 rounded-3xl bg-background-secondary-default" />
      <div className="h-28 rounded-3xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelStrengtheningLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-strengthening"
      loading={loading}
      fixture={<PanelStrengtheningFixture />}
      fallback={<PanelStrengtheningFallback />}
    >
      {children}
    </PageBones>
  );
}
