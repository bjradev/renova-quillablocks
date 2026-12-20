"use client";

import { useMemo, useState } from "react";
import {
  RiCloseLine,
  RiExternalLinkLine,
  RiGroupLine,
  RiWallet3Line,
} from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { InstitutionCampaignProgress } from "@/components/institution/institution-campaign-progress";
import { InstitutionOnboarding } from "@/components/institution/institution-onboarding";
import { InstitutionWalletMovementsTable } from "@/components/institution/institution-wallet-movements-table";
import { InstitutionWelcomeBanner } from "@/components/institution/institution-welcome-banner";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelHomeLoading } from "@/components/loading/panel-home-loading";
import { LoadError } from "@/components/campaigns/load-error";
import { useInstitutionCampaigns } from "@/hooks/use-campaigns";
import { usePageReady } from "@/hooks/use-page-ready";
import { isPublicCampaign } from "@/lib/campaigns";
import { summarizeInstitutionCampaigns } from "@/lib/institution-campaigns";
import { listInstitutionWalletMovements } from "@/lib/institution-wallet";

export function InstitutionHome() {
  const { ready, account } = useInstitutionSession();
  const {
    campaigns: institutionCampaigns,
    ready: campaignsReady,
    error,
    refetch,
  } = useInstitutionCampaigns();
  const pageReady = usePageReady(ready && campaignsReady);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null,
  );

  const approved = account?.status === "approved";
  const campaigns = useMemo(
    () => (approved ? institutionCampaigns : []),
    [approved, institutionCampaigns],
  );

  const activeCampaignId = useMemo(
    () =>
      selectedCampaignId && campaigns.some((c) => c.id === selectedCampaignId)
        ? selectedCampaignId
        : null,
    [campaigns, selectedCampaignId],
  );

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === activeCampaignId) ?? null,
    [activeCampaignId, campaigns],
  );

  const visibleCampaigns = useMemo(
    () => (selectedCampaign ? [selectedCampaign] : campaigns),
    [campaigns, selectedCampaign],
  );

  const liveCampaigns = useMemo(
    () => visibleCampaigns.filter(isPublicCampaign),
    [visibleCampaigns],
  );

  const summary = useMemo(
    () => summarizeInstitutionCampaigns(liveCampaigns),
    [liveCampaigns],
  );

  const movements = useMemo(
    () => listInstitutionWalletMovements(Boolean(approved), liveCampaigns),
    [approved, liveCampaigns],
  );

  if (!account) return <PanelHomeLoading loading />;

  const toggleCampaign = (id: string) => {
    setSelectedCampaignId((prev) => (prev === id ? null : id));
  };

  const stats: Stat[] = [
    {
      icon: RiWallet3Line,
      label: selectedCampaign ? "Recaudo de campaña" : "Recaudo total",
      value: <CopAmount amount={summary.raisedCop} />,
      delta: `${summary.progress}% meta`,
      deltaColor: summary.progress > 0 ? "lime" : "neutral",
    },
    {
      icon: RiGroupLine,
      label: "Comunidad donante",
      value: summary.donorsCount.toLocaleString("es-CO"),
      delta: selectedCampaign
        ? `${selectedCampaign.daysLeft} días`
        : `${summary.campaignCount} ${summary.campaignCount === 1 ? "campaña" : "campañas"}`,
      deltaColor: "neutral",
    },
  ];

  return (
    <PanelHomeLoading loading={!pageReady}>
      <div className="flex w-full flex-col gap-6">
        <InstitutionWelcomeBanner />

        {approved ? null : <InstitutionOnboarding />}

        {error ? (
          <LoadError message={error} onRetry={() => void refetch()} />
        ) : null}

        {selectedCampaign ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background-secondary-default px-4 py-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-caption-1-semibold text-text-secondary">
                Vista enfocada en campaña
              </p>
              <p className="truncate text-body-medium text-text-primary">
                {selectedCampaign.title}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <ButtonLink
                href={`/panel/campanas/${selectedCampaign.id}`}
                variant="ghost"
                size="small"
                trailingIcon={RiExternalLinkLine}
              >
                Abrir campaña
              </ButtonLink>
              <Button
                variant="secondary"
                size="small"
                leadingIcon={RiCloseLine}
                onClick={() => setSelectedCampaignId(null)}
              >
                Ver todas
              </Button>
            </div>
          </div>
        ) : null}

        <StatCards stats={stats} columns={2} />

        {approved && liveCampaigns.length > 0 ? (
          <InstitutionCampaignProgress
            campaigns={
              selectedCampaign && isPublicCampaign(selectedCampaign)
                ? [selectedCampaign]
                : campaigns.filter(isPublicCampaign)
            }
            selectedCampaignId={activeCampaignId}
            onSelectCampaign={toggleCampaign}
          />
        ) : null}

        {approved ? (
          <section className="flex flex-col gap-3">
            <Tabs defaultSelectedKey="campaigns">
              <TabList aria-label="Detalle operativo">
                <Tab id="campaigns" count={visibleCampaigns.length}>
                  Campañas
                </Tab>
                <Tab id="movements" count={movements.length}>
                  Movimientos
                </Tab>
              </TabList>
              <TabPanel id="campaigns">
                <InstitutionCampaignList campaigns={visibleCampaigns} />
              </TabPanel>
              <TabPanel id="movements">
                <InstitutionWalletMovementsTable movements={movements} />
              </TabPanel>
            </Tabs>
          </section>
        ) : (
          <section className="flex flex-col gap-3">
            <h2 className="text-title-2-medium text-text-primary">Campañas</h2>
            <InstitutionCampaignList campaigns={campaigns} />
          </section>
        )}
      </div>
    </PanelHomeLoading>
  );
}
