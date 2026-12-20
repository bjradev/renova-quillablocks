"use client";

import { useMemo } from "react";
import { Skeleton } from "boneyard-js/react";
import { RiArrowRightLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { CampaignBentoGrid } from "@/components/home/campaign-bento-grid";
import { LoadError } from "@/components/campaigns/load-error";
import { usePublicCampaigns } from "@/hooks/use-campaigns";
import { isActiveCampaign, type Campaign } from "@/lib/campaigns";
import { INSTITUTION_SEED_CAMPAIGNS } from "@/lib/institution-campaign-seed";

const NOOP = () => {};
const HOME_CAMPAIGN_LIMIT = 6;

function CampaignsFallback() {
  return (
    <div
      aria-busy
      className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default md:col-span-2" />
      <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default" />
      <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default" />
      <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default" />
    </div>
  );
}

function previewCampaigns(campaigns: Campaign[]) {
  return [...campaigns]
    .filter(isActiveCampaign)
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, HOME_CAMPAIGN_LIMIT);
}

export interface CampaignsSectionProps {
  onSelectCampaign: (campaign: Campaign) => void;
}

export function CampaignsSection({ onSelectCampaign }: CampaignsSectionProps) {
  const { campaigns, isLoading, error, refetch } = usePublicCampaigns();
  const activeCampaigns = useMemo(
    () => previewCampaigns(campaigns),
    [campaigns],
  );
  const fixtureCampaigns = previewCampaigns(INSTITUTION_SEED_CAMPAIGNS);

  return (
    <section id="campanas" aria-labelledby="campaigns-heading" className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="campaigns-heading" className="text-title-2-semibold text-text-primary">
            Campañas ambientales activas
          </h2>
          <p className="text-body-regular text-text-secondary">
            Solo campañas aprobadas por Renova que hoy reciben donaciones.
          </p>
        </div>
        <ButtonLink
          href="/campanas"
          variant="secondary"
          trailingIcon={RiArrowRightLine}
          className="w-fit"
        >
          Ver todas las campañas
        </ButtonLink>
      </div>

      <Skeleton
        name="campaigns-bento-grid"
        loading={isLoading}
        animate="shimmer"
        transition={240}
        select="viewport"
        fallback={<CampaignsFallback />}
        fixture={
          <CampaignBentoGrid
            campaigns={fixtureCampaigns}
            highlightFirst
            onSelectCampaign={NOOP}
          />
        }
      >
        {error ? (
          <LoadError message={error} onRetry={() => void refetch()} />
        ) : activeCampaigns.length > 0 ? (
          <CampaignBentoGrid
            campaigns={activeCampaigns}
            highlightFirst={activeCampaigns.length > 1}
            onSelectCampaign={onSelectCampaign}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-14 text-center shadow-card">
            <h3 className="text-headline-semibold text-text-primary">
              No hay campañas activas ahora
            </h3>
            <p className="max-w-md text-body-regular text-text-secondary">
              Cuando Renova apruebe una nueva campaña, aparecerá aquí para recibir
              donaciones.
            </p>
          </div>
        )}
      </Skeleton>
    </section>
  );
}
