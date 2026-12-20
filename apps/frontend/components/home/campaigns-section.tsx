"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import { RiRefreshLine, RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { SearchField } from "@/components/base/search-field/search-field";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { CampaignBentoGrid } from "@/components/home/campaign-bento-grid";
import { usePublicCampaigns } from "@/hooks/use-campaign-store";
import { INITIAL_CAMPAIGNS } from "@/lib/campaign-seed";
import { fetchCampaigns } from "@/lib/campaign-store";
import {
  getFundingPercentage,
  type Campaign,
  type CampaignSortOption,
} from "@/lib/campaigns";

const NOOP = () => {};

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
      <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default" />
    </div>
  );
}

export interface CampaignsSectionProps {
  onSelectCampaign: (campaign: Campaign) => void;
}

export function CampaignsSection({ onSelectCampaign }: CampaignsSectionProps) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<CampaignSortOption>("featured");
  const liveCampaigns = usePublicCampaigns();

  const { data, isPending, isFetching, refetch } = useQuery({
    queryKey: ["campaigns"],
    queryFn: fetchCampaigns,
  });

  const isLoading = isPending || isFetching;

  const filteredCampaigns = useMemo(() => {
    const source = data ? liveCampaigns : [];
    const normalized = query.trim().toLowerCase();

    const matched = normalized
      ? source.filter(
          (campaign) =>
            campaign.title.toLowerCase().includes(normalized) ||
            campaign.location.toLowerCase().includes(normalized) ||
            campaign.institution.name.toLowerCase().includes(normalized),
        )
      : [...source];

    if (sortBy === "recent") {
      return matched.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    if (sortBy === "near-goal") {
      return matched.sort(
        (a, b) =>
          getFundingPercentage(b.raisedCop, b.goalCop) -
          getFundingPercentage(a.raisedCop, a.goalCop),
      );
    }

    return matched.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [data, liveCampaigns, query, sortBy]);

  return (
    <section id="campanas" aria-labelledby="campaigns-heading" className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-1">
            <h2 id="campaigns-heading" className="text-title-2-semibold text-text-primary">
              Campañas ambientales activas
            </h2>
            <p className="text-body-regular text-text-secondary">
              Todas las campañas visibles fueron creadas por instituciones verificadas por
              el equipo de Renova.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0 lg:flex-nowrap">
            <SegmentedControl
              aria-label="Ordenar campañas"
              selectedKeys={[sortBy]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0] as CampaignSortOption | undefined;
                if (next) setSortBy(next);
              }}
            >
              <SegmentedControlItem id="featured">Destacadas</SegmentedControlItem>
              <SegmentedControlItem id="recent">Más recientes</SegmentedControlItem>
              <SegmentedControlItem id="near-goal">Cerca de meta</SegmentedControlItem>
            </SegmentedControl>

            <Button
              variant="secondary"
              size="small"
              iconOnly
              leadingIcon={isLoading ? ButtonSpinner : RiRefreshLine}
              aria-label={isLoading ? "Recargando campañas" : "Recargar campañas"}
              aria-busy={isLoading || undefined}
              onClick={() => {
                if (!isLoading) void refetch();
              }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchField
            aria-label="Buscar campañas ambientales"
            placeholder="Buscar por proyecto, ubicación o institución..."
            value={query}
            onChange={setQuery}
            isLoading={isLoading}
            className="sm:max-w-md"
          />

          <span className="text-caption-1-medium text-text-secondary tabular-nums">
            {isLoading
              ? "Cargando campañas verificadas..."
              : `${filteredCampaigns.length} ${
                  filteredCampaigns.length === 1 ? "campaña disponible" : "campañas disponibles"
                }`}
          </span>
        </div>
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
            campaigns={INITIAL_CAMPAIGNS}
            highlightFirst
            onSelectCampaign={NOOP}
          />
        }
      >
        {filteredCampaigns.length > 0 ? (
          <CampaignBentoGrid
            campaigns={filteredCampaigns}
            highlightFirst={!query.trim() && sortBy === "featured"}
            onSelectCampaign={onSelectCampaign}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-14 text-center shadow-card">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default text-foreground-icon-secondary">
              <RiSearchLine className="size-6" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-headline-semibold text-text-primary">
                No encontramos campañas con ese criterio
              </h3>
              <p className="max-w-md text-body-regular text-text-secondary">
                Intenta con otro nombre de proyecto, ubicación o institución aprobada.
              </p>
            </div>
            <Button variant="secondary" size="small" onClick={() => setQuery("")}>
              Limpiar búsqueda
            </Button>
          </div>
        )}
      </Skeleton>
    </section>
  );
}
