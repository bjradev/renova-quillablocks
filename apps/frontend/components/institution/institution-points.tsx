"use client";

import { usePollar } from "@pollar/react";
import { useQuery } from "@tanstack/react-query";
import { LoadError } from "@/components/campaigns/load-error";
import { RiCopperCoinLine, RiHandCoinLine } from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { InstitutionAffiliateStore } from "@/components/institution/institution-affiliate-store";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { InstitutionPointsHistory } from "@/components/institution/institution-points-history";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelPointsLoading } from "@/components/loading/panel-points-loading";
import { usePageReady } from "@/hooks/use-page-ready";
import { formatCurrencyCop } from "@/lib/campaigns";
import {
  COP_PER_POINT,
  fetchInstitutionPoints,
  formatPoints,
} from "@/lib/institution-points";

export function InstitutionPoints() {
  const { ready, account } = useInstitutionSession();
  const { getClient } = usePollar();
  const approved = account?.status === "approved";
  const query = useQuery({
    queryKey: ["points", account?.id],
    queryFn: () => fetchInstitutionPoints(getClient()),
    enabled: approved,
  });
  const pageReady = usePageReady(ready && (!approved || !query.isPending));
  if (!account) return <PanelPointsLoading loading />;

  const summary = query.data ?? {
    earned: 0,
    spent: 0,
    balance: 0,
    products: [],
    redemptions: [],
  };
  const availableShare =
    summary.earned > 0
      ? Math.round((summary.balance / summary.earned) * 100)
      : 0;
  const stats: Stat[] = [
    {
      icon: RiCopperCoinLine,
      label: "Saldo disponible",
      value: formatPoints(summary.balance),
      delta: summary.earned > 0 ? `${availableShare}% disp.` : "",
      deltaColor: summary.balance > 0 ? "lime" : "neutral",
    },
    {
      icon: RiHandCoinLine,
      label: "Ganados en campañas",
      value: formatPoints(summary.earned),
      delta: "",
      deltaColor: summary.earned > 0 ? "lime" : "neutral",
    },
  ];

  return (
    <PanelPointsLoading loading={!pageReady}>
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Tienda de puntos</h1>
        <p className="text-body-regular text-text-secondary">
          Cada {formatCurrencyCop(COP_PER_POINT)} recaudados en tus campañas
          suman 1 punto para canjear con aliados de Renova.
        </p>
      </div>

      {query.error ? (
        <LoadError
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      ) : approved ? (
        <>
          <div className="flex flex-col gap-2">
            <StatCards stats={stats} columns={2} />
            <p className="text-caption-1-medium text-text-secondary tabular-nums">
              {formatPoints(summary.earned)} ganados − {formatPoints(summary.spent)}{" "}
              canjeados = {formatPoints(summary.balance)} de saldo.
            </p>
          </div>

          <Tabs defaultSelectedKey="store">
            <TabList aria-label="Tienda de puntos">
              <Tab id="store">Tienda</Tab>
              <Tab id="history" count={summary.redemptions.length}>
                Canjes
              </Tab>
            </TabList>
            <TabPanel id="store">
              <InstitutionAffiliateStore
                products={summary.products}
                balance={summary.balance}
              />
            </TabPanel>
            <TabPanel id="history">
              <InstitutionPointsHistory redemptions={summary.redemptions} />
            </TabPanel>
          </Tabs>
        </>
      ) : (
        <InstitutionLockedNotice
          title="Puntos bloqueados"
          description="Cuando Renova apruebe tu organización y otorgue el Sello Renova, podrás generar puntos con tus campañas y canjearlos."
          href="/panel"
          action="Volver a la guía"
        />
      )}
    </div>
    </PanelPointsLoading>
  );
}
