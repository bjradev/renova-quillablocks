"use client";

import { useMemo } from "react";
import {
  RiCheckboxCircleLine,
  RiFlag2Line,
  RiMoneyDollarCircleLine,
  RiSeedlingLine,
  RiTimeLine,
} from "@remixicon/react";
import { formatCompactCop } from "@/components/application/charts/chart-utils";
import {
  StageBarsCard,
  type StageBarItem,
} from "@/components/application/charts/stage-bars-card";
import { CopAmount } from "@/components/institution/cop-amount";
import {
  formatCurrencyCop,
  getFundingPercentage,
  type Campaign,
} from "@/lib/campaigns";
import { getCampaignColorPair } from "@/lib/institution-analytics";

const MILESTONE_ICONS = [
  RiSeedlingLine,
  RiFlag2Line,
  RiCheckboxCircleLine,
  RiMoneyDollarCircleLine,
] as const;

export function InstitutionCampaignGoalChart({
  campaign,
}: {
  campaign: Campaign;
}) {
  const { stages, progress, remainingCop } = useMemo(() => {
    const overallProgress = getFundingPercentage(
      campaign.raisedCop,
      campaign.goalCop,
    );
    const remaining = Math.max(0, campaign.goalCop - campaign.raisedCop);

    if (campaign.paymentMilestones.length === 0) {
      const fallback: StageBarItem[] = [
        {
          id: "raised",
          label: "Recaudado",
          value: campaign.raisedCop,
          share: overallProgress,
          color: "var(--color-chart-7)",
          activeColor: "var(--color-chart-7-active)",
          icon: RiMoneyDollarCircleLine,
          hoverDelta: `${overallProgress}% meta`,
          hoverMeta: (
            <>
              Meta <CopAmount amount={campaign.goalCop} /> ·{" "}
              {campaign.donorsCount}{" "}
              {campaign.donorsCount === 1 ? "donante" : "donantes"}
            </>
          ),
        },
        {
          id: "remaining",
          label: "Por recaudar",
          value: remaining,
          share: Math.max(0, 100 - overallProgress),
          color: "var(--color-chart-8)",
          activeColor: "var(--color-chart-8-active)",
          icon: RiTimeLine,
          hoverDelta: `${Math.max(0, 100 - overallProgress)}% restante`,
          hoverMeta: <>Meta total <CopAmount amount={campaign.goalCop} /></>,
        },
      ];
      return {
        stages: fallback,
        progress: overallProgress,
        remainingCop: remaining,
      };
    }

    let available = campaign.raisedCop;
    const mapped: StageBarItem[] = campaign.paymentMilestones.map(
      (milestone, index) => {
        const covered = Math.min(available, milestone.amountCop);
        available = Math.max(0, available - covered);
        const share = getFundingPercentage(covered, milestone.amountCop);
        const missing = Math.max(0, milestone.amountCop - covered);
        const pair = getCampaignColorPair(index);

        return {
          id: milestone.id,
          label: `Hito ${index + 1} · ${milestone.title}`,
          shortLabel: `${index + 1}. ${milestone.title}`,
          value: covered,
          share,
          color: pair.color,
          activeColor: pair.activeColor,
          icon: MILESTONE_ICONS[index % MILESTONE_ICONS.length],
          hoverDelta: share === 100 ? "Cubierto" : `${share}% cubierto`,
          hoverMeta:
            missing === 0 ? (
              <>
                Meta del hito <CopAmount amount={milestone.amountCop} /> ·
                Completamente cubierto
              </>
            ) : (
              <>
                Meta del hito <CopAmount amount={milestone.amountCop} /> ·
                Faltan <CopAmount amount={missing} />
              </>
            ),
        };
      },
    );

    return {
      stages: mapped,
      progress: overallProgress,
      remainingCop: remaining,
    };
  }, [campaign]);

  return (
    <StageBarsCard
      title="Avance de la meta por hito"
      headlineValue={campaign.raisedCop}
      formatValue={formatCurrencyCop}
      formatCompactValue={formatCompactCop}
      delta={`${progress}% meta`}
      deltaColor={progress > 0 ? "lime" : "neutral"}
      subtitle={
        <>
          Meta <CopAmount amount={campaign.goalCop} /> ·{" "}
          {remainingCop > 0 ? (
            <>
              Faltan <CopAmount amount={remainingCop} />
            </>
          ) : (
            "Meta cubierta"
          )}{" "}
          · {campaign.donorsCount}{" "}
          {campaign.donorsCount === 1 ? "donante" : "donantes"}
        </>
      }
      stages={stages}
    />
  );
}
