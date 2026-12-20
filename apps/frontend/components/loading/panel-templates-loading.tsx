"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

function PanelTemplatesFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Plantillas</h1>
        <p className="text-body-regular text-text-secondary">
          Plantillas para estructurar campañas, evidencias e informes.
        </p>
      </div>
      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <p className="text-body-regular text-text-secondary">
          Pronto vas a poder partir de plantillas de meta, presupuesto y hitos de pago.
        </p>
      </section>
    </div>
  );
}

function PanelTemplatesFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-32 rounded-3xl bg-background-secondary-default" />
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
