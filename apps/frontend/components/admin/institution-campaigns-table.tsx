"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { RenovaDonationButton } from "@/components/admin/renova-donation-button";
import { Chip } from "@/components/base/badges/chip";
import { ButtonLink } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { Select, SelectItem } from "@/components/base/select/select";
import { CopAmount } from "@/components/institution/cop-amount";
import { isCampaignPendingReview } from "@/lib/admin-api";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  getFundingPercentage,
  type Campaign,
  type CampaignStatus,
} from "@/lib/campaigns";

const STATUS_FILTERS: Array<{ id: "all" | CampaignStatus; label: string }> = [
  { id: "all", label: "Todos los estados" },
  { id: "draft", label: CAMPAIGN_STATUS_LABEL.draft },
  { id: "in_review", label: CAMPAIGN_STATUS_LABEL.in_review },
  { id: "changes_requested", label: CAMPAIGN_STATUS_LABEL.changes_requested },
  { id: "active", label: CAMPAIGN_STATUS_LABEL.active },
  { id: "awaiting_evidence", label: CAMPAIGN_STATUS_LABEL.awaiting_evidence },
  { id: "completed", label: CAMPAIGN_STATUS_LABEL.completed },
  { id: "rejected", label: CAMPAIGN_STATUS_LABEL.rejected },
  { id: "cancelled", label: CAMPAIGN_STATUS_LABEL.cancelled },
];

export function InstitutionCampaignsTable({
  campaigns,
}: {
  campaigns: Campaign[];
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
          <Link
            href={`/admin/campanas/${row.original.id}`}
            className="flex min-w-0 flex-col gap-0.5"
          >
            <span className="text-body-medium text-text-primary">
              {row.original.title}
            </span>
            <span className="text-caption-1-medium text-text-secondary">
              {row.original.location}
            </span>
          </Link>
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
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => (
          <Chip
            variant="caption"
            color={
              isCampaignPendingReview(row.original) &&
              row.original.status === "active"
                ? "yellow"
                : campaignStatusColor(row.original.status)
            }
          >
            {isCampaignPendingReview(row.original) &&
            row.original.status === "active"
              ? "Activa sin fondo"
              : CAMPAIGN_STATUS_LABEL[row.original.status]}
          </Chip>
        ),
      },
      {
        id: "actions",
        header: "Acciones",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink
              href={`/admin/campanas/${row.original.id}`}
              variant="secondary"
              size="small"
            >
              Abrir
            </ButtonLink>
            <RenovaDonationButton campaign={row.original} />
          </div>
        ),
      },
    ],
    [],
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
