"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";
import { INSTITUTION_SEED_CAMPAIGNS } from "@/lib/institution-campaign-seed";
import { CopAmount } from "@/components/institution/cop-amount";
import { getFundingPercentage } from "@/lib/campaigns";

function PanelCampaignDetailFixture() {
  const campaign = INSTITUTION_SEED_CAMPAIGNS[0];
  const progress = getFundingPercentage(campaign.raisedCop, campaign.goalCop);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">{campaign.title}</h1>
        <p className="text-body-regular text-text-secondary">{campaign.location}</p>
      </div>
      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <p className="text-body-medium text-text-primary">Avance de la meta · {progress}%</p>
        <p className="text-body-medium text-text-primary tabular-nums">
          <CopAmount amount={campaign.raisedCop} /> de{" "}
          <CopAmount amount={campaign.goalCop} /> ·{" "}
          {campaign.donorsCount} donantes
        </p>
        <p className="text-body-regular text-text-secondary">{campaign.summary}</p>
      </section>
      <section className="h-48 rounded-3xl border border-border-button-default bg-background-primary-default p-5" />
    </div>
  );
}

function PanelCampaignDetailFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-40 rounded-3xl bg-background-secondary-default" />
      <div className="h-48 rounded-3xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelCampaignDetailLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-campaign-detail"
      loading={loading}
      fixture={<PanelCampaignDetailFixture />}
      fallback={<PanelCampaignDetailFallback />}
    >
      {children}
    </PageBones>
  );
}
