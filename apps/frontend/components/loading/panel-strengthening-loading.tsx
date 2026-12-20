"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

function PanelStrengtheningFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Fortalecimiento</h1>
        <p className="text-body-regular text-text-secondary">
          Prepara tu organización para obtener el Sello Renova.
        </p>
      </div>
      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <h2 className="text-headline-semibold text-text-primary">
          Completa la formación para obtener el Sello Renova
        </h2>
        <p className="text-body-regular text-text-secondary">
          0 de 10 videos vistos
        </p>
      </section>
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        <div className="aspect-video rounded-3xl bg-background-secondary-default" />
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="text-headline-semibold text-text-primary">
            Contenido del curso
          </h2>
          <div className="h-16 rounded-2xl bg-background-secondary-default" />
          <div className="h-16 rounded-2xl bg-background-secondary-default" />
        </div>
      </div>
    </div>
  );
}

function PanelStrengtheningFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-28 rounded-3xl bg-background-secondary-default" />
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        <div className="aspect-video rounded-3xl bg-background-secondary-default" />
        <div className="h-48 rounded-3xl bg-background-secondary-default" />
      </div>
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
