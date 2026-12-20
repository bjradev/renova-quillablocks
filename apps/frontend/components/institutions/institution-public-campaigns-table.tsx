"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { Select, SelectItem } from "@/components/base/select/select";
import { CopAmount } from "@/components/institution/cop-amount";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  getFundingPercentage,
  type Campaign,
  type CampaignStatus,
} from "@/lib/campaigns";
import { summarizeDeliverables } from "@/lib/institution-profile";

const STATUS_FILTERS: Array<{ id: "all" | CampaignStatus; label: string }> = [
  { id: "all", label: "Todos los estados" },
  { id: "active", label: CAMPAIGN_STATUS_LABEL.active },
  { id: "awaiting_evidence", label: CAMPAIGN_STATUS_LABEL.awaiting_evidence },
  { id: "completed", label: CAMPAIGN_STATUS_LABEL.completed },
];

export function InstitutionPublicCampaignsTable({
  campaigns,
  onOpen,
}: {
  campaigns: Campaign[];
  onOpen: (campaign: Campaign) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<"all" | CampaignStatus>(
    "all",
  );

  const data = useMemo(
    () =>
      statusFilter === "all"
        ? campaigns
        : campaigns.filter((campaign) => campaign.status === statusFilter),
    [campaigns, statusFilter],
  );

  const columns = useMemo<ColumnDef<Campaign>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Campaña",
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => onOpen(row.original)}
            className="flex min-w-0 flex-col gap-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <span className="text-body-medium text-text-primary">
              {row.original.title}
            </span>
            <span className="text-caption-1-medium text-text-secondary">
              {row.original.location}
            </span>
          </button>
        ),
      },
      {
        accessorKey: "raisedCop",
        header: "Recaudado",
        cell: ({ row }) => (
          <>
            <span className="text-body-medium text-text-primary tabular-nums">
              <CopAmount amount={row.original.raisedCop} />
            </span>
            <span className="block text-caption-1-medium text-text-secondary tabular-nums">
              de <CopAmount amount={row.original.goalCop} />
            </span>
          </>
        ),
      },
      {
        accessorKey: "donorsCount",
        header: "Donantes",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary tabular-nums">
            {row.original.donorsCount}
          </span>
        ),
      },
      {
        id: "progress",
        accessorFn: (campaign) =>
          getFundingPercentage(campaign.raisedCop, campaign.goalCop),
        header: "Avance",
        cell: ({ row }) => {
          const progress = getFundingPercentage(
            row.original.raisedCop,
            row.original.goalCop,
          );
          return (
            <div className="flex min-w-28 flex-col gap-1">
              <ProgressBar
                value={progress}
                maxValue={100}
                size="sm"
                aria-label={`${progress}% de la meta`}
              />
              <span className="text-caption-1-medium text-text-secondary tabular-nums">
                {progress}%
              </span>
            </div>
          );
        },
      },
      {
        id: "evidence",
        accessorFn: (campaign) => summarizeDeliverables([campaign]).proven,
        header: "Evidencia",
        cell: ({ row }) => {
          const { paid, proven } = summarizeDeliverables([row.original]);
          return (
            <span className="text-body-medium text-text-primary tabular-nums">
              {paid > 0 ? `${proven} de ${paid}` : "Sin pagos"}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => (
          <Chip
            variant="caption"
            color={campaignStatusColor(row.original.status)}
          >
            {CAMPAIGN_STATUS_LABEL[row.original.status]}
          </Chip>
        ),
      },
      {
        id: "actions",
        header: "Detalle",
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            variant="secondary"
            size="small"
            onClick={() => onOpen(row.original)}
          >
            Ver campaña
          </Button>
        ),
      },
    ],
    [onOpen],
  );

  return (
    <InstitutionDataTable
      ariaLabel="Campañas de la organización"
      data={data}
      columns={columns}
      getRowId={(campaign) => campaign.id}
      resultLabel={(count) =>
        `${count.toLocaleString("es-CO")} ${count === 1 ? "campaña" : "campañas"}`
      }
      searchPlaceholder="Buscar"
      matchesQuery={(campaign, query) =>
        campaign.title.toLowerCase().includes(query) ||
        campaign.location.toLowerCase().includes(query)
      }
      emptyMessage={
        campaigns.length === 0
          ? "Todavía no ha publicado campañas."
          : "Ninguna campaña coincide con los filtros."
      }
      minWidthClassName="min-w-[960px]"
      filters={
        <Select
          aria-label="Filtrar por estado"
          className="shrink-0"
          popoverClassName="min-w-40"
          selectedKey={statusFilter}
          onSelectionChange={(key) =>
            setStatusFilter(String(key) as "all" | CampaignStatus)
          }
        >
          {STATUS_FILTERS.map((filter) => (
            <SelectItem key={filter.id} id={filter.id} textValue={filter.label}>
              {filter.label}
            </SelectItem>
          ))}
        </Select>
      }
    />
  );
}
