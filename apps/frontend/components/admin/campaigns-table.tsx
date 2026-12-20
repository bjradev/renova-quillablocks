"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { Chip } from "@/components/base/badges/chip";
import { ButtonLink } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { CopAmount } from "@/components/institution/cop-amount";
import { isCampaignPendingReview } from "@/lib/admin-api";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  type Campaign,
  type CampaignStatus,
} from "@/lib/campaigns";

const STATUS_FILTERS: Array<{
  id: "pending" | "all" | CampaignStatus;
  label: string;
}> = [
  { id: "pending", label: "Pendientes" },
  { id: "all", label: "Todos" },
  { id: "in_review", label: CAMPAIGN_STATUS_LABEL.in_review },
  { id: "changes_requested", label: CAMPAIGN_STATUS_LABEL.changes_requested },
  { id: "active", label: CAMPAIGN_STATUS_LABEL.active },
  { id: "awaiting_evidence", label: CAMPAIGN_STATUS_LABEL.awaiting_evidence },
  { id: "completed", label: CAMPAIGN_STATUS_LABEL.completed },
  { id: "rejected", label: CAMPAIGN_STATUS_LABEL.rejected },
  { id: "cancelled", label: CAMPAIGN_STATUS_LABEL.cancelled },
];

export function CampaignsTable({ items }: { items: Campaign[] }) {
  const [statusFilter, setStatusFilter] = useState<
    "pending" | "all" | CampaignStatus
  >("pending");

  const data = useMemo(() => {
    if (statusFilter === "all") return items;
    if (statusFilter === "pending") {
      return items.filter(isCampaignPendingReview);
    }
    return items.filter((campaign) => campaign.status === statusFilter);
  }, [items, statusFilter]);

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
        accessorFn: (campaign) => campaign.institution.name,
        id: "institution",
        header: "Organización",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary">
            {row.original.institution.name}
          </span>
        ),
      },
      {
        accessorKey: "goalCop",
        header: "Meta",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-body-medium text-text-primary tabular-nums">
            <CopAmount amount={row.original.goalCop} />
          </span>
        ),
      },
      {
        accessorFn: (campaign) => campaign.paymentMilestones.length,
        id: "milestones",
        header: "Entregables",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary tabular-nums">
            {row.original.paymentMilestones.length}
          </span>
        ),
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
        enableSorting: false,
        header: "Abrir",
        cell: ({ row }) => (
          <ButtonLink
            href={`/admin/campanas/${row.original.id}`}
            variant="secondary"
            size="small"
          >
            Abrir
          </ButtonLink>
        ),
      },
    ],
    [],
  );

  return (
    <InstitutionDataTable
      ariaLabel="Campañas"
      data={data}
      columns={columns}
      getRowId={(campaign) => campaign.id}
      resultLabel={(count) =>
        `${count.toLocaleString("es-CO")} ${count === 1 ? "campaña" : "campañas"}`
      }
      searchPlaceholder="Buscar"
      matchesQuery={(campaign, query) =>
        campaign.title.toLowerCase().includes(query) ||
        campaign.location.toLowerCase().includes(query) ||
        campaign.institution.name.toLowerCase().includes(query)
      }
      emptyMessage={
        items.length === 0
          ? "Todavía no hay campañas enviadas a Renova."
          : "Ninguna campaña coincide con los filtros."
      }
      minWidthClassName="min-w-[860px]"
      filters={
        <Select
          aria-label="Filtrar por estado"
          className="shrink-0"
          popoverClassName="min-w-40"
          selectedKey={statusFilter}
          onSelectionChange={(key) =>
            setStatusFilter(String(key) as "pending" | "all" | CampaignStatus)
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
