"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RiLayoutGridLine, RiListCheck, RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Pagination } from "@/components/base/pagination/pagination";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { CampaignList } from "@/components/campaigns/campaign-list";
import { CampaignBentoGrid } from "@/components/home/campaign-bento-grid";
import { usePublicCampaigns } from "@/hooks/use-campaign-store";
import { fetchCampaigns } from "@/lib/campaign-store";
import {
  getFundingPercentage,
  type Campaign,
  type CampaignSortOption,
} from "@/lib/campaigns";

const PAGE_SIZE = 9;

type CatalogStatusFilter = "all" | "active" | "completed";
type CatalogView = "cards" | "list";

function sortCampaigns(campaigns: Campaign[], sortBy: CampaignSortOption) {
  const next = [...campaigns];
  if (sortBy === "recent") {
    return next.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (sortBy === "near-goal") {
    return next.sort(
      (a, b) =>
        getFundingPercentage(b.raisedCop, b.goalCop) -
        getFundingPercentage(a.raisedCop, a.goalCop),
    );
  }
  return next.sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
  );
}

export function CampaignsCatalog({
  onSelectCampaign,
}: {
  onSelectCampaign: (campaign: Campaign) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CatalogStatusFilter>("all");
  const [location, setLocation] = useState("all");
  const [sortBy, setSortBy] = useState<CampaignSortOption>("featured");
  const [view, setView] = useState<CatalogView>("cards");
  const [page, setPage] = useState(1);
  const liveCampaigns = usePublicCampaigns();

  const { data, isPending, isFetching } = useQuery({
    queryKey: ["campaigns"],
    queryFn: fetchCampaigns,
  });

  const isLoading = isPending || isFetching;
  const source = useMemo(
    () => (data ? liveCampaigns : []),
    [data, liveCampaigns],
  );

  const locations = useMemo(
    () =>
      Array.from(new Set(source.map((campaign) => campaign.location))).sort(
        (a, b) => a.localeCompare(b, "es"),
      ),
    [source],
  );

  const filteredCampaigns = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const matched = source.filter((campaign) => {
      if (status === "active" && campaign.status !== "active") return false;
      if (status === "completed" && campaign.status === "active") return false;
      if (location !== "all" && campaign.location !== location) return false;
      if (!normalized) return true;
      return (
        campaign.title.toLowerCase().includes(normalized) ||
        campaign.location.toLowerCase().includes(normalized) ||
        campaign.institution.name.toLowerCase().includes(normalized)
      );
    });
    return sortCampaigns(matched, sortBy);
  }, [location, query, sortBy, source, status]);

  const totalPages = Math.max(1, Math.ceil(filteredCampaigns.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageCampaigns = filteredCampaigns.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function resetPage() {
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Campañas</h1>
        <p className="text-body-regular text-text-secondary">
          Campañas aprobadas por Renova. Filtra, cambia la vista y abre el
          detalle para donar.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card">
        <SearchField
          aria-label="Buscar campañas"
          placeholder="Buscar por proyecto, ubicación u organización..."
          value={query}
          onChange={(value) => {
            setQuery(value);
            resetPage();
          }}
          isLoading={isLoading}
        />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <SegmentedControl
              aria-label="Filtrar por estado"
              selectedKeys={[status]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0] as CatalogStatusFilter | undefined;
                if (!next) return;
                setStatus(next);
                resetPage();
              }}
            >
              <SegmentedControlItem id="all">Todas</SegmentedControlItem>
              <SegmentedControlItem id="active">Activas</SegmentedControlItem>
              <SegmentedControlItem id="completed">Completadas</SegmentedControlItem>
            </SegmentedControl>

            <Select
              aria-label="Filtrar por ubicación"
              size="sm"
              selectedKey={location}
              onSelectionChange={(key) => {
                setLocation(String(key));
                resetPage();
              }}
            >
              <SelectItem id="all" textValue="Todas las ubicaciones">
                Todas las ubicaciones
              </SelectItem>
              {locations.map((item) => (
                <SelectItem key={item} id={item} textValue={item}>
                  {item}
                </SelectItem>
              ))}
            </Select>

            <Select
              aria-label="Ordenar campañas"
              size="sm"
              selectedKey={sortBy}
              onSelectionChange={(key) => {
                setSortBy(String(key) as CampaignSortOption);
                resetPage();
              }}
            >
              <SelectItem id="featured" textValue="Destacadas">
                Destacadas
              </SelectItem>
              <SelectItem id="recent" textValue="Más recientes">
                Más recientes
              </SelectItem>
              <SelectItem id="near-goal" textValue="Cerca de meta">
                Cerca de meta
              </SelectItem>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-caption-1-medium text-text-secondary tabular-nums">
              {isLoading
                ? "Cargando..."
                : `${filteredCampaigns.length} ${
                    filteredCampaigns.length === 1 ? "campaña" : "campañas"
                  }`}
            </span>
            <Button
              variant={view === "cards" ? "primary" : "secondary"}
              size="small"
              iconOnly
              leadingIcon={RiLayoutGridLine}
              aria-label="Ver como tarjetas"
              onClick={() => setView("cards")}
            />
            <Button
              variant={view === "list" ? "primary" : "secondary"}
              size="small"
              iconOnly
              leadingIcon={RiListCheck}
              aria-label="Ver como listado"
              onClick={() => setView("list")}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div
          aria-busy
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          <div className="h-[280px] rounded-3xl bg-background-secondary-default" />
          <div className="h-[280px] rounded-3xl bg-background-secondary-default" />
          <div className="h-[280px] rounded-3xl bg-background-secondary-default" />
        </div>
      ) : pageCampaigns.length > 0 ? (
        view === "cards" ? (
          <CampaignBentoGrid
            campaigns={pageCampaigns}
            highlightFirst={false}
            onSelectCampaign={onSelectCampaign}
          />
        ) : (
          <CampaignList
            campaigns={pageCampaigns}
            onSelectCampaign={onSelectCampaign}
          />
        )
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-14 text-center shadow-card">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default text-foreground-icon-secondary">
            <RiSearchLine className="size-6" aria-hidden />
          </span>
          <h2 className="text-headline-semibold text-text-primary">
            No encontramos campañas con ese criterio
          </h2>
          <Button
            variant="secondary"
            size="small"
            onClick={() => {
              setQuery("");
              setStatus("all");
              setLocation("all");
              resetPage();
            }}
          >
            Limpiar filtros
          </Button>
        </div>
      )}

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onChange={setPage}
        aria-label="Paginación de campañas"
      />
    </div>
  );
}
