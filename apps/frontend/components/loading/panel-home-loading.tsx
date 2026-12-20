"use client";

import type { ReactNode } from "react";
import { RiGroupLine, RiWallet3Line } from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { InstitutionCampaignProgress } from "@/components/institution/institution-campaign-progress";
import { PageBones } from "@/components/loading/page-bones";
import { isPublicCampaign } from "@/lib/campaigns";
import { summarizeInstitutionCampaigns } from "@/lib/institution-campaigns";
import { INSTITUTION_SEED_CAMPAIGNS } from "@/lib/institution-campaign-seed";

const PUBLIC_FIXTURE_CAMPAIGNS =
  INSTITUTION_SEED_CAMPAIGNS.filter(isPublicCampaign);

const FIXTURE_SUMMARY = summarizeInstitutionCampaigns(PUBLIC_FIXTURE_CAMPAIGNS);

const FIXTURE_STATS: Stat[] = [
  {
    icon: RiWallet3Line,
    label: "Recaudo total",
    value: <CopAmount amount={FIXTURE_SUMMARY.raisedCop} />,
    delta: `${FIXTURE_SUMMARY.progress}% meta`,
    deltaColor: "lime",
  },
  {
    icon: RiGroupLine,
    label: "Comunidad donante",
    value: FIXTURE_SUMMARY.donorsCount.toLocaleString("es-CO"),
    delta: `${FIXTURE_SUMMARY.campaignCount} campañas`,
    deltaColor: "neutral",
  },
];

function PanelHomeFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="relative isolate min-h-52 overflow-hidden rounded-3xl bg-background-secondary-default sm:min-h-60">
        <div className="flex min-h-52 flex-col justify-end gap-2 p-5 sm:min-h-60 sm:p-6">
          <p className="text-caption-1-semibold text-text-secondary">
            Bienvenida
          </p>
          <h1 className="text-title-1-medium text-text-primary">
            Fundación Manglar Vivo
          </h1>
          <p className="text-body-regular text-text-secondary">
            Tus campañas ya pueden recibir donaciones con Sello Renova.
          </p>
        </div>
      </section>
      <StatCards stats={FIXTURE_STATS} columns={2} />
      <InstitutionCampaignProgress campaigns={PUBLIC_FIXTURE_CAMPAIGNS} />
      <section className="flex flex-col gap-3">
        <h2 className="text-title-2-medium text-text-primary">Campañas</h2>
        <InstitutionCampaignList campaigns={INSTITUTION_SEED_CAMPAIGNS} />
      </section>
    </div>
  );
}

function PanelHomeFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="min-h-52 rounded-3xl bg-background-secondary-default sm:min-h-60" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-[132px] rounded-2xl bg-background-secondary-default" />
        <div className="h-[132px] rounded-2xl bg-background-secondary-default" />
      </div>
      <div className="h-72 rounded-2xl bg-background-secondary-default" />
      <div className="h-56 rounded-2xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelHomeLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-home"
      loading={loading}
      fixture={<PanelHomeFixture />}
      fallback={<PanelHomeFallback />}
    >
      {children}
    </PageBones>
  );
}
