"use client";

import {
  RiFundsLine,
  RiGroupLine,
  RiMegaphoneLine,
  RiPieChartLine,
} from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { InstitutionOnboarding } from "@/components/institution/institution-onboarding";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { formatCurrencyUsd } from "@/lib/campaigns";
import {
  getInstitutionCampaigns,
  summarizeInstitutionCampaigns,
} from "@/lib/institution-campaigns";

export function InstitutionHome() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  const approved = account.status === "approved";
  const campaigns = approved ? getInstitutionCampaigns(account.id) : [];
  const summary = summarizeInstitutionCampaigns(campaigns);
  const stats: Stat[] = [
    {
      icon: RiFundsLine,
      label: "Recaudado",
      value: formatCurrencyUsd(summary.raisedUsd),
      delta: "—",
      deltaColor: "neutral",
    },
    {
      icon: RiGroupLine,
      label: "Donantes",
      value: summary.donorsCount.toLocaleString("es-CO"),
      delta: "—",
      deltaColor: "neutral",
    },
    {
      icon: RiMegaphoneLine,
      label: "Campañas",
      value: String(summary.campaignCount),
      delta: "—",
      deltaColor: "neutral",
    },
    {
      icon: RiPieChartLine,
      label: "Avance de la meta",
      value: `${summary.progress}%`,
      delta: "—",
      deltaColor: "neutral",
    },
  ];

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Inicio</h1>
        <p className="flex flex-wrap items-center gap-1.5 text-body-regular text-text-secondary">
          <span>{account.name}</span>
          {approved ? <InstitutionSeal /> : null}
          <span>· {account.city}</span>
        </p>
      </header>

      {approved ? null : <InstitutionOnboarding />}

      <StatCards stats={stats} />

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-title-2-medium text-text-primary">Campañas</h2>
            <p className="text-body-regular text-text-secondary">
              Recaudación, donantes y avance de cada campaña publicada.
            </p>
          </div>
          {approved ? (
            <ButtonLink href="/panel/campanas" variant="secondary" size="small">
              Ver campañas
            </ButtonLink>
          ) : null}
        </div>
        <InstitutionCampaignList
          campaigns={campaigns}
          institutionName={account.name}
          verified={approved}
        />
      </section>
    </div>
  );
}
