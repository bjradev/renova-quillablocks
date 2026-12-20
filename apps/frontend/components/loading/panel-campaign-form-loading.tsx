"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

function PanelCampaignFormFixture() {
  return (
    <div className="flex w-full flex-col gap-7">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-semibold text-text-primary">
          Nueva campaña
        </h1>
        <p className="text-body-regular text-text-secondary">
          Te guiamos paso a paso. Al final, el equipo de Renova revisa la
          solicitud antes de publicarla.
        </p>
      </div>
      <div className="flex flex-col gap-4 border-b border-separator-border pb-6">
        <div className="grid grid-cols-4 gap-3">
          <div className="h-7 rounded-lg bg-background-secondary-default" />
          <div className="h-7 rounded-lg bg-background-secondary-default" />
          <div className="h-7 rounded-lg bg-background-secondary-default" />
          <div className="h-7 rounded-lg bg-background-secondary-default" />
        </div>
        <div className="h-7 w-44 rounded-lg bg-background-secondary-default" />
      </div>
      <div className="flex flex-col gap-5">
        <div className="h-10 rounded-2lg bg-background-secondary-default" />
        <div className="h-28 rounded-2lg bg-background-secondary-default" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="h-10 rounded-2lg bg-background-secondary-default" />
          <div className="h-10 rounded-2lg bg-background-secondary-default" />
        </div>
      </div>
    </div>
  );
}

function PanelCampaignFormFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-7">
      <div className="h-14 rounded-2xl bg-background-secondary-default" />
      <div className="h-20 rounded-2xl bg-background-secondary-default" />
      <div className="h-64 rounded-2xl bg-background-secondary-default" />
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
