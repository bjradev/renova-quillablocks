"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

function PanelCampaignFormFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Nueva campaña</h1>
        <p className="text-body-regular text-text-secondary">
          Te guiamos paso a paso. Al final, el equipo de Renova revisa la
          solicitud antes de publicarla.
        </p>
      </div>
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="h-6 w-32 rounded-xl bg-background-secondary-default" />
        <div className="h-8 w-48 rounded-xl bg-background-secondary-default" />
        <div className="h-1.5 rounded-full bg-background-secondary-default" />
      </section>
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="h-12 rounded-xl bg-background-secondary-default" />
        <div className="h-28 rounded-xl bg-background-secondary-default" />
        <div className="h-12 rounded-xl bg-background-secondary-default" />
        <div className="h-12 rounded-xl bg-background-secondary-default" />
      </section>
    </div>
  );
}

function PanelCampaignFormFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-24 rounded-3xl bg-background-secondary-default" />
      <div className="h-72 rounded-3xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelCampaignFormLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-campaign-form"
      loading={loading}
      fixture={<PanelCampaignFormFixture />}
      fallback={<PanelCampaignFormFallback />}
    >
      {children}
    </PageBones>
  );
}
