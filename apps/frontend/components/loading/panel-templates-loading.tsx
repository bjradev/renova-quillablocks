"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

const FIXTURE_FOLDERS = [
  "Formulación de proyectos",
  "Administración y contabilidad",
  "Marketing y comunicación",
  "Seguimiento y transparencia",
] as const;

const FIXTURE_FILES = [
  "Ficha de proyecto.pdf",
  "Presupuesto de proyecto.csv",
  "Plan de hitos y desembolsos.csv",
  "Perfil organizacional.pdf",
] as const;

function PanelTemplatesFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Plantillas</h1>
        <p className="text-body-regular text-text-secondary">
          Herramientas prácticas para planificar, gestionar y demostrar tu
          impacto.
        </p>
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-semibold text-text-primary">Carpetas</h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,168px),1fr))] gap-3">
          {FIXTURE_FOLDERS.map((name) => (
            <li
              key={name}
              className="flex min-h-[112px] flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4"
            >
              <span className="size-10 rounded-2xl bg-background-secondary-default" />
              <span className="text-body-medium text-text-primary">{name}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-semibold text-text-primary">
          Todas las plantillas
        </h2>
        <div className="h-9 rounded-full bg-background-secondary-default" />
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-3">
          {FIXTURE_FILES.map((fileName) => (
            <li
              key={fileName}
              className="flex items-center gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-3"
            >
              <span className="size-10 rounded-xl bg-background-secondary-default" />
              <span className="text-body-medium text-text-primary">{fileName}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function PanelTemplatesFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,168px),1fr))] gap-3">
        <div className="h-[112px] rounded-3xl bg-background-secondary-default" />
        <div className="h-[112px] rounded-3xl bg-background-secondary-default" />
        <div className="h-[112px] rounded-3xl bg-background-secondary-default" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-3">
        <div className="h-16 rounded-2xl bg-background-secondary-default" />
        <div className="h-16 rounded-2xl bg-background-secondary-default" />
        <div className="h-16 rounded-2xl bg-background-secondary-default" />
      </div>
    </div>
  );
}

export function PanelTemplatesLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-templates"
      loading={loading}
      fixture={<PanelTemplatesFixture />}
      fallback={<PanelTemplatesFallback />}
    >
      {children}
    </PageBones>
  );
}
