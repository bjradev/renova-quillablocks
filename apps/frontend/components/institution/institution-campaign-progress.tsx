"use client";

import { useMemo } from "react";
import {
  RiFlagLine,
  RiLeafLine,
  RiPlantLine,
  RiSeedlingLine,
  RiWaterFlashLine,
} from "@remixicon/react";
import {
  StageBarsCard,
  type StageBarItem,
} from "@/components/application/charts/stage-bars-card";
import { formatCompactCop } from "@/components/application/charts/chart-utils";
import { CopAmount } from "@/components/institution/cop-amount";
import {
  formatCurrencyCop,
  getFundingPercentage,
  type Campaign,
} from "@/lib/campaigns";
import { summarizeInstitutionCampaigns } from "@/lib/institution-campaigns";
import {
  formatShortCampaignLabel,
  getCampaignColorPair,
} from "@/lib/institution-analytics";

const STAGE_ICONS = [
  RiSeedlingLine,
  RiPlantLine,
  RiWaterFlashLine,
  RiLeafLine,
  RiFlagLine,
] as const;

export function InstitutionCampaignProgress({
  campaigns,
  selectedCampaignId,
  onSelectCampaign,
}: {
  campaigns: Campaign[];
  selectedCampaignId?: string | null;
  onSelectCampaign?: (campaignId: string) => void;
}) {
  const { stages, totalRaised, remainingCop, overallProgress } = useMemo(() => {
    const summary = summarizeInstitutionCampaigns(campaigns);

    const mapped: StageBarItem[] = campaigns.map((campaign, index) => {
      const pair = getCampaignColorPair(index);
      const goalPct = getFundingPercentage(campaign.raisedCop, campaign.goalCop);
      const remaining = Math.max(0, campaign.goalCop - campaign.raisedCop);

      return {
        id: campaign.id,
        label: campaign.title,
        shortLabel: formatShortCampaignLabel(campaign.title),
        value: campaign.raisedCop,
        share: goalPct,
        color: pair.color,
        activeColor: pair.activeColor,
        icon: STAGE_ICONS[index % STAGE_ICONS.length],
        hoverDelta: `${goalPct}% meta`,
        hoverMeta: (
          <>
            Meta <CopAmount amount={campaign.goalCop} /> · Faltan{" "}
            <CopAmount amount={remaining} /> · {campaign.donorsCount} donantes
          </>
        ),
      };
    });

    return {
      stages: mapped,
      totalRaised: summary.raisedCop,
      remainingCop: Math.max(0, summary.goalCop - summary.raisedCop),
      overallProgress: summary.progress,
    };
  }, [campaigns]);

  if (campaigns.length === 0) return null;

  return (
    <StageBarsCard
      title="Avance de meta por campaña"
      headlineValue={totalRaised}
      formatValue={formatCurrencyCop}
      formatCompactValue={formatCompactCop}
      delta={`${overallProgress}% meta`}
      deltaColor={overallProgress > 0 ? "lime" : "neutral"}
      subtitle={
        <>
          Faltan <CopAmount amount={remainingCop} /> para la meta combinada ·
          Clic en una campaña para filtrar el panel
        </>
      }
      stages={stages}
      selectedId={selectedCampaignId}
      onSelectStage={onSelectCampaign}
    />
  );
}
