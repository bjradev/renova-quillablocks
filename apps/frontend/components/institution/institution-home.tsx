"use client";

import {
  RiFundsLine,
  RiGroupLine,
  RiMegaphoneLine,
  RiPieChartLine,
} from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { InstitutionOnboarding } from "@/components/institution/institution-onboarding";
import { InstitutionWelcomeBanner } from "@/components/institution/institution-welcome-banner";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useInstitutionCampaigns } from "@/hooks/use-campaign-store";
import { formatCurrencyCop } from "@/lib/campaigns";
import { summarizeInstitutionCampaigns } from "@/lib/institution-campaigns";

export function InstitutionHome() {
  const { account } = useInstitutionSession();
  const institutionCampaigns = useInstitutionCampaigns(account?.id ?? "");
  if (!account) return null;

  const approved = account.status === "approved";
  const campaigns = approved ? institutionCampaigns : [];
  const summary = summarizeInstitutionCampaigns(campaigns);
  const stats: Stat[] = [
    {
      icon: RiFundsLine,
      label: "Recaudado",
      value: formatCurrencyCop(summary.raisedCop),
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiGroupLine,
      label: "Donantes",
      value: summary.donorsCount.toLocaleString("es-CO"),
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiMegaphoneLine,
      label: "Campañas",
      value: String(summary.campaignCount),
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiPieChartLine,
      label: "Avance de la meta",
      value: `${summary.progress}%`,
      delta: "",
      deltaColor: "neutral",
    },
  ];

  return (
    <div className="flex w-full flex-col gap-6">
      <InstitutionWelcomeBanner />

      {approved ? null : <InstitutionOnboarding />}

      <StatCards stats={stats} />

      <section className="flex flex-col gap-3">
        <h2 className="text-title-2-medium text-text-primary">Campañas</h2>
        <InstitutionCampaignList campaigns={campaigns} />
      </section>
    </div>
  );
}
