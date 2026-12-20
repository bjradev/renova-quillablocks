"use client";

import { useMemo, useState } from "react";
import {
  SankeyChartCard,
  type SankeyLinkItem,
  type SankeyNodeItem,
} from "@/components/application/charts/sankey-chart-card";
import { formatCompactCop } from "@/components/application/charts/chart-utils";
import { Select, SelectItem } from "@/components/base/select/select";
import {
  formatCurrencyCop,
  sumAmountCop,
  type Campaign,
} from "@/lib/campaigns";

type BudgetViewMode = "rubros-hitos" | "recaudo-rubros";

const SANKEY_COLORS = [
  { color: "var(--color-chart-7)", activeColor: "var(--color-chart-7-active)" },
  { color: "var(--color-chart-5)", activeColor: "var(--color-chart-5-active)" },
  { color: "var(--color-chart-8)", activeColor: "var(--color-chart-8-active)" },
  { color: "var(--color-chart-6)", activeColor: "var(--color-chart-6-active)" },
  { color: "var(--color-chart-3)", activeColor: "var(--color-chart-3-active)" },
  { color: "var(--color-chart-1)", activeColor: "var(--color-chart-1-active)" },
] as const;

function allocateProportionalLinks(
  sources: SankeyNodeItem[],
  targets: SankeyNodeItem[],
): SankeyLinkItem[] {
  const totalTarget = targets.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  if (totalTarget <= 0) return [];

  const links: SankeyLinkItem[] = [];
  for (const source of sources) {
    if (source.value <= 0) continue;
    let remaining = source.value;
    targets.forEach((target, index) => {
      if (target.value <= 0) return;
      const isLast = index === targets.length - 1;
      const share = isLast
        ? remaining
        : Math.round((source.value * target.value) / totalTarget);
      const value = Math.max(0, Math.min(remaining, share));
      remaining -= value;
      if (value > 0) {
        links.push({
          sourceId: source.id,
          targetId: target.id,
          value,
        });
      }
    });
  }
  return links;
}

export function InstitutionCampaignBudgetChart({
  campaign,
}: {
  campaign: Campaign;
}) {
  const hasMilestones = campaign.paymentMilestones.length > 0;
  const hasBudget = campaign.budgetItems.length > 0;
  const canShowFundingView = campaign.goalCop > 0 && hasBudget;
  const [view, setView] = useState<BudgetViewMode>(
    hasBudget && hasMilestones ? "rubros-hitos" : "recaudo-rubros",
  );

  const effectiveView: BudgetViewMode =
    view === "rubros-hitos" && (!hasBudget || !hasMilestones)
      ? "recaudo-rubros"
      : view;

  const chartData = useMemo(() => {
    const budgetTotal = sumAmountCop(campaign.budgetItems);
    const total = budgetTotal > 0 ? budgetTotal : campaign.goalCop;

    if (effectiveView === "rubros-hitos" && hasBudget && hasMilestones) {
      const sources: SankeyNodeItem[] = campaign.budgetItems.map((item, index) => {
        const pair = SANKEY_COLORS[index % SANKEY_COLORS.length];
        return {
          id: item.id,
          label: item.title,
          value: item.amountCop,
          color: pair.color,
          activeColor: pair.activeColor,
        };
      });
      const targets: SankeyNodeItem[] = campaign.paymentMilestones.map(
        (item, index) => ({
          id: item.id,
          label: `${index + 1}. ${item.title}`,
          value: item.amountCop,
        }),
      );
      return {
        title: "Distribución del presupuesto",
        headlineValue: total,
        sources,
        targets,
        links: allocateProportionalLinks(sources, targets),
        sourceFooterLabel: "Rubros del presupuesto",
        targetFooterLabel: "Participación en los pagos",
      };
    }

    const raised = Math.min(campaign.raisedCop, total);
    const pending = Math.max(0, total - raised);
    const sources: SankeyNodeItem[] = [
      ...(raised > 0
        ? [
            {
              id: "funding-raised",
              label: "Recaudado",
              value: raised,
              color: "var(--color-chart-7)",
              activeColor: "var(--color-chart-7-active)",
            },
          ]
        : []),
      ...(pending > 0
        ? [
            {
              id: "funding-pending",
              label: "Por recaudar",
              value: pending,
              color: "var(--color-chart-8)",
              activeColor: "var(--color-chart-8-active)",
            },
          ]
        : []),
    ];
    const targets: SankeyNodeItem[] = campaign.budgetItems.map((item) => ({
      id: item.id,
      label: item.title,
      value: item.amountCop,
    }));

    return {
      title: "Cobertura del recaudo por rubro",
      headlineValue: total,
      sources,
      targets,
      links: allocateProportionalLinks(sources, targets),
      sourceFooterLabel: "Estado del recaudo",
      targetFooterLabel: "Participación por rubro",
    };
  }, [campaign, effectiveView, hasBudget, hasMilestones]);

  if (!hasBudget || chartData.sources.length === 0 || chartData.targets.length === 0) {
    return null;
  }

  return (
    <SankeyChartCard
      title={chartData.title}
      headlineValue={chartData.headlineValue}
      formatValue={formatCurrencyCop}
      formatCompactValue={formatCompactCop}
      sources={chartData.sources}
      targets={chartData.targets}
      links={chartData.links}
      sourceFooterLabel={chartData.sourceFooterLabel}
      targetFooterLabel={chartData.targetFooterLabel}
      headerControl={
        hasMilestones && canShowFundingView ? (
          <Select
            aria-label="Vista de distribución"
            size="sm"
            popoverClassName="min-w-44"
            selectedKey={effectiveView}
            onSelectionChange={(key) => setView(String(key) as BudgetViewMode)}
          >
            <SelectItem id="rubros-hitos" textValue="Rubros → Entregables">
              Rubros → Entregables
            </SelectItem>
            <SelectItem id="recaudo-rubros" textValue="Recaudo → Rubros">
              Recaudo → Rubros
            </SelectItem>
          </Select>
        ) : undefined
      }
    />
  );
}
