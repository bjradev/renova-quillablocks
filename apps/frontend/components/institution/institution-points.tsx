"use client";

import { RiCopperCoinLine, RiHandCoinLine } from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { InstitutionAffiliateStore } from "@/components/institution/institution-affiliate-store";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { InstitutionPointsHistory } from "@/components/institution/institution-points-history";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelPointsLoading } from "@/components/loading/panel-points-loading";
import {
  useCampaignStoreReady,
  useInstitutionCampaigns,
} from "@/hooks/use-campaign-store";
import { usePageReady } from "@/hooks/use-page-ready";
import {
  useInstitutionRedemptions,
  usePointsStoreReady,
} from "@/hooks/use-points-store";
import { formatCurrencyCop } from "@/lib/campaigns";
import {
  COP_PER_POINT,
  formatPoints,
  summarizeInstitutionPoints,
} from "@/lib/institution-points";

export function InstitutionPoints() {
  const { ready, account } = useInstitutionSession();
  const campaignStoreReady = useCampaignStoreReady();
  const pointsStoreReady = usePointsStoreReady();
  const pageReady = usePageReady(ready && campaignStoreReady && pointsStoreReady);
  const campaigns = useInstitutionCampaigns(account?.id ?? "");
  const redemptions = useInstitutionRedemptions(account?.id ?? "");
  if (!account) return <PanelPointsLoading loading />;

  const approved = account.status === "approved";
  const visibleCampaigns = approved ? campaigns : [];
  const visibleRedemptions = approved ? redemptions : [];
  const summary = summarizeInstitutionPoints(
    visibleCampaigns,
    visibleRedemptions,
  );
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
      delta:
        visibleCampaigns.length > 0
          ? `${visibleCampaigns.length} ${visibleCampaigns.length === 1 ? "campaña" : "campañas"}`
          : "",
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

      {approved ? (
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
              <Tab id="history" count={visibleRedemptions.length}>
                Canjes
              </Tab>
            </TabList>
            <TabPanel id="store">
              <InstitutionAffiliateStore
                institutionId={account.id}
                balance={summary.balance}
              />
            </TabPanel>
            <TabPanel id="history">
              <InstitutionPointsHistory redemptions={visibleRedemptions} />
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
