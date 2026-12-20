"use client";

import type { ReactNode } from "react";
import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { PageBones } from "@/components/loading/page-bones";
import { INSTITUTION_SEED_CAMPAIGNS } from "@/lib/institution-campaign-seed";

function PanelCampaignsFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Campañas</h1>
        <p className="text-body-regular text-text-secondary">
          Carga y seguimiento de campañas ambientales.
        </p>
      </div>
      <InstitutionCampaignList campaigns={INSTITUTION_SEED_CAMPAIGNS} />
    </div>
  );
}

function PanelCampaignsFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-64 rounded-3xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelCampaignsLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-campaigns"
      loading={loading}
      fixture={<PanelCampaignsFixture />}
      fallback={<PanelCampaignsFallback />}
    >
      {children}
    </PageBones>
  );
}
