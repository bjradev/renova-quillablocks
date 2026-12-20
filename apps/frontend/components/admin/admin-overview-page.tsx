"use client";

import {
  RiGroupLine,
  RiHandCoinLine,
  RiMegaphoneLine,
  RiMoneyDollarCircleLine,
  RiShieldCheckLine,
} from "@remixicon/react";
import { AdminPending } from "@/components/admin/admin-pending";
import { AdminRecords } from "@/components/admin/admin-records";
import { formatCompactCop } from "@/components/application/charts/chart-utils";
import { FunnelChartCard } from "@/components/application/charts/funnel-chart-card";
import {
  StageBarsCard,
  type StageBarItem,
} from "@/components/application/charts/stage-bars-card";
import {
  StatCards,
  type Stat,
} from "@/components/application/dashboard/stat-cards";
import { LoadError } from "@/components/campaigns/load-error";
import { CopAmount } from "@/components/institution/cop-amount";
import { useAdminOverview } from "@/hooks/use-admin";
import type { AdminCampaign, AdminInstitution } from "@/lib/admin-api";
import { formatCurrencyCop, getFundingPercentage } from "@/lib/campaigns";
import { getCampaignColorPair } from "@/lib/institution-analytics";

const TOP_CAMPAIGNS = 5;

const formatCount = (value: number) =>
  Math.round(value).toLocaleString("es-CO");
const plural = (count: number, one: string, many: string) =>
  `${formatCount(count)} ${count === 1 ? one : many}`;

/** Cada paso cuenta solo a quienes completaron también los anteriores. */
const PROGRAM_STEPS: {
  label: string;
  done: (item: AdminInstitution) => boolean;
}[] = [
  { label: "Registradas", done: () => true },
  { label: "Evaluación", done: (item) => item.financePassed },
  { label: "Fortalecimiento", done: (item) => item.trainingCompleted },
  { label: "Con sello", done: (item) => item.status === "approved" },
  { label: "Con campaña", done: (item) => item.campaigns > 0 },
];

/** En qué paso del programa se quedan las organizaciones. */
function ProgramChart({ institutions }: { institutions: AdminInstitution[] }) {
  const stages = PROGRAM_STEPS.map(({ label }, index) => ({
    id: label,
    label,
    value: institutions.filter((item) =>
      PROGRAM_STEPS.slice(0, index + 1).every((step) => step.done(item)),
    ).length,
    color: getCampaignColorPair(index).color,
  }));

  return (
    <FunnelChartCard
      title="Camino de las organizaciones"
      subtitle="Cuántas llegan a cada paso del programa"
      stages={stages}
    />
  );
}

/** Las que más han recaudado, frente a su meta. */
function FundingChart({ campaigns }: { campaigns: AdminCampaign[] }) {
  const published = campaigns.filter((item) => item.contractId);
  const raised = published.reduce((sum, item) => sum + item.raisedCop, 0);
  const goal = published.reduce((sum, item) => sum + item.goalCop, 0);
  const stages: StageBarItem[] = [...published]
    .sort((a, b) => b.raisedCop - a.raisedCop)
    .slice(0, TOP_CAMPAIGNS)
    .map((item, index) => {
      const share = getFundingPercentage(item.raisedCop, item.goalCop);
      return {
        id: item.id,
        label: item.title,
        value: item.raisedCop,
        share,
        icon: RiMegaphoneLine,
        hoverDelta: `${share}% meta`,
        hoverMeta: (
          <>
            Meta <CopAmount amount={item.goalCop} /> · Liberado{" "}
            <CopAmount amount={item.releasedCop} />
          </>
        ),
        ...getCampaignColorPair(index),
      };
    });

  return (
    <StageBarsCard
      title="Recaudo de campañas publicadas"
      headlineValue={raised}
      formatValue={formatCurrencyCop}
      formatCompactValue={formatCompactCop}
      delta={`${getFundingPercentage(raised, goal)}% meta`}
      deltaColor={raised > 0 ? "lime" : "neutral"}
      subtitle={
        stages.length > 0 ? (
          <>
            Meta <CopAmount amount={goal} /> ·{" "}
            {plural(published.length, "campaña", "campañas")}
          </>
        ) : (
          "Todavía no hay campañas publicadas."
        )
      }
      stages={stages}
    />
  );
}

export function AdminOverviewPage() {
  const { data, error, refetch } = useAdminOverview();

  const stats: Stat[] = data
    ? [
        {
          icon: RiMoneyDollarCircleLine,
          label: "Donado",
          value: <CopAmount amount={data.totals.raisedCop} />,
          delta: plural(data.totals.donations, "donación", "donaciones"),
          deltaColor: "neutral",
        },
        {
          icon: RiShieldCheckLine,
          label: "Protegido en fondos",
          value: (
            <CopAmount
              amount={data.totals.raisedCop - data.totals.releasedCop}
            />
          ),
          delta: "",
          deltaColor: "neutral",
        },
        {
          icon: RiHandCoinLine,
          label: "Liberado",
          value: <CopAmount amount={data.totals.releasedCop} />,
          delta: plural(data.totals.payments, "pago", "pagos"),
          deltaColor: "neutral",
        },
        {
          icon: RiGroupLine,
          label: "Donantes",
          value: formatCount(data.totals.donors),
          delta: "",
          deltaColor: "neutral",
        },
      ]
    : [];

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Resumen</h1>
        <p className="text-body-regular text-text-secondary">
          Cuánto entró, cuánto se liberó y qué espera a Renova.
        </p>
      </div>

      {error ? (
        <>
          <AdminPending />
          <LoadError message={error.message} onRetry={() => void refetch()} />
        </>
      ) : !data ? (
        <div aria-busy className="flex flex-col gap-6">
          <div className="h-32 rounded-2xl bg-background-secondary-default" />
          <div className="h-72 rounded-2xl bg-background-secondary-default" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AdminPending />
            <div className="h-72 rounded-2xl bg-background-secondary-default" />
          </div>
        </div>
      ) : (
        <>
          <StatCards stats={stats} />
          <ProgramChart institutions={data.institutions} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AdminPending />
            <FundingChart campaigns={data.campaigns} />
          </div>
          <AdminRecords overview={data} />
        </>
      )}
    </>
  );
}
