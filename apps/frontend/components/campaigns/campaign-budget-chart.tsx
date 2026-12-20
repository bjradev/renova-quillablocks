"use client";

import { useMemo, useState } from "react";
import {
  RiFlag2Line,
  RiHandCoinLine,
  RiMoneyDollarCircleLine,
  RiSeedlingLine,
} from "@remixicon/react";
import { formatCompactCop } from "@/components/application/charts/chart-utils";
import {
  StageBarsCard,
  type StageBarItem,
} from "@/components/application/charts/stage-bars-card";
import { CopAmount } from "@/components/institution/cop-amount";
import { formatCurrencyCop, sumAmountCop, type Campaign } from "@/lib/campaigns";
import { getCampaignColorPair } from "@/lib/institution-analytics";

const BUDGET_ICONS = [
  RiSeedlingLine,
  RiHandCoinLine,
  RiFlag2Line,
  RiMoneyDollarCircleLine,
] as const;

export function CampaignBudgetChart({ campaign }: { campaign: Campaign }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { total, stages } = useMemo(() => {
    const items = campaign.budgetItems.filter((item) => item.amountCop > 0);
    const budgetTotal = sumAmountCop(items) || campaign.goalCop;
    if (items.length === 0 || budgetTotal <= 0) {
      return { total: 0, stages: [] as StageBarItem[] };
    }

    const mapped: StageBarItem[] = items.map((item, index) => {
      const pair = getCampaignColorPair(index);
      const share = Math.round((item.amountCop / budgetTotal) * 100);
      return {
        id: item.id,
        label: item.title,
        shortLabel: item.title,
        value: item.amountCop,
        share,
        color: pair.color,
        activeColor: pair.activeColor,
        icon: BUDGET_ICONS[index % BUDGET_ICONS.length],
        hoverDelta: `${share}% del fondo`,
        hoverMeta: (
          <>
            <CopAmount amount={item.amountCop} /> de{" "}
            <CopAmount amount={budgetTotal} />
          </>
        ),
      };
    });

    return { total: budgetTotal, stages: mapped };
  }, [campaign]);

  if (stages.length === 0 || total <= 0) return null;

  return (
    <StageBarsCard
      title="¿En qué se usará el dinero?"
      headlineValue={total}
      formatValue={formatCurrencyCop}
      formatCompactValue={formatCompactCop}
      delta={`${stages.length} rubros`}
      deltaColor="lime"
      subtitle={campaign.impactHighlight}
      stages={stages}
      selectedId={selectedId}
      onSelectStage={(id) =>
        setSelectedId((prev) => (prev === id ? null : id))
      }
    />
  );
}
