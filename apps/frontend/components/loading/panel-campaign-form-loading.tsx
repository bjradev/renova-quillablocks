"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

function PanelCampaignFormFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Nueva campaña</h1>
        <p className="text-body-regular text-text-secondary">
          Carga meta, presupuesto, entregables e hitos de pago.
        </p>
      </div>
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="h-12 rounded-xl bg-background-secondary-default" />
        <div className="h-28 rounded-xl bg-background-secondary-default" />
        <div className="h-12 rounded-xl bg-background-secondary-default" />
        <div className="h-12 rounded-xl bg-background-secondary-default" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-12 rounded-xl bg-background-secondary-default" />
          <div className="h-12 rounded-xl bg-background-secondary-default" />
        </div>
      </section>
      <section className="h-40 rounded-3xl border border-border-button-default bg-background-primary-default" />
      <section className="h-32 rounded-3xl border border-border-button-default bg-background-primary-default" />
    </div>
  );
}

function PanelCampaignFormFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-72 rounded-3xl bg-background-secondary-default" />
      <div className="h-40 rounded-3xl bg-background-secondary-default" />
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
