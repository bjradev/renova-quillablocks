"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { Chip } from "@/components/base/badges/chip";
import { ButtonLink } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { isEvidencePending, type EvidenceReview } from "@/lib/admin-api";
import { formatCurrencyCop } from "@/lib/campaigns";
import {
  formatCurrencyUsdc,
  formatWalletMovementDate,
} from "@/lib/institution-wallet";

const STATUS_FILTERS: Array<{
  id: "pending" | "all" | EvidenceReview["status"];
  label: string;
}> = [
  { id: "pending", label: "Pendientes" },
  { id: "all", label: "Todos" },
  { id: "in_review", label: "Por revisar" },
  { id: "approved", label: "Aprobada, falta pagar" },
  { id: "changes_requested", label: "Ajustes pedidos" },
  { id: "released", label: "Pagado" },
];

const STATUS_CHIP: Record<
  EvidenceReview["status"],
  { label: string; color: "yellow" | "blue" | "lime" | "orange" }
> = {
  in_review: { label: "Por revisar", color: "yellow" },
  approved: { label: "Aprobada, falta pagar", color: "blue" },
  changes_requested: { label: "Ajustes pedidos", color: "orange" },
  released: { label: "Pagado", color: "lime" },
};

export function EvidenceTable({ items }: { items: EvidenceReview[] }) {
  const [statusFilter, setStatusFilter] = useState<
    "pending" | "all" | EvidenceReview["status"]
  >("pending");

  const data = useMemo(() => {
    if (statusFilter === "all") return items;
    if (statusFilter === "pending") return items.filter(isEvidencePending);
    return items.filter((item) => item.status === statusFilter);
  }, [items, statusFilter]);

  const columns = useMemo<ColumnDef<EvidenceReview>[]>(
    () => [
      {
        accessorKey: "milestoneTitle",
        header: "Entregable",
        cell: ({ row }) => (
          <Link
            href={`/admin/evidencias/${row.original.id}`}
            className="flex min-w-0 flex-col gap-0.5"
          >
            <span className="text-body-medium text-text-primary">
              {row.original.milestoneTitle}
            </span>
            <span className="text-caption-1-medium text-text-secondary">
              {row.original.campaignTitle}
            </span>
          </Link>
        ),
      },
      {
        accessorKey: "institutionName",
        header: "Organización",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary">
            {row.original.institutionName}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => {
          const status = STATUS_CHIP[row.original.status];
          return (
            <Chip variant="caption" color={status.color}>
              {status.label}
            </Chip>
          );
        },
      },
      {
        accessorKey: "submittedAt",
        header: "Enviado",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-body-medium text-text-primary">
            {formatWalletMovementDate(row.original.submittedAt)}
          </span>
        ),
      },
      {
        accessorKey: "amountCop",
        header: "Monto",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="whitespace-nowrap text-body-medium text-text-primary tabular-nums">
              {formatCurrencyCop(row.original.amountCop)}
            </span>
            <span className="text-caption-1-medium text-text-secondary tabular-nums">
              {formatCurrencyUsdc(row.original.amountUsdc)}
            </span>
          </div>
        ),
      },
      {
        id: "files",
        enableSorting: false,
        header: "Archivos",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary tabular-nums">
            {row.original.files.length}
          </span>
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "Revisar",
        cell: ({ row }) => (
          <ButtonLink
            href={`/admin/evidencias/${row.original.id}`}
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
      ariaLabel="Evidencias y pagos"
      data={data}
      columns={columns}
      getRowId={(item) => item.id}
      resultLabel={(count) =>
        `${count.toLocaleString("es-CO")} ${count === 1 ? "evidencia" : "evidencias"}`
      }
      searchPlaceholder="Buscar"
      matchesQuery={(item, query) =>
        item.milestoneTitle.toLowerCase().includes(query) ||
        item.campaignTitle.toLowerCase().includes(query) ||
        item.institutionName.toLowerCase().includes(query)
      }
      emptyMessage={
        items.length === 0
          ? "Todavía no hay evidencias enviadas."
          : "Ninguna evidencia coincide con los filtros."
      }
      minWidthClassName="min-w-[860px]"
      filters={
        <Select
          aria-label="Filtrar por estado"
          className="shrink-0"
          popoverClassName="min-w-40"
          selectedKey={statusFilter}
          onSelectionChange={(key) =>
            setStatusFilter(
              String(key) as "pending" | "all" | EvidenceReview["status"],
            )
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
