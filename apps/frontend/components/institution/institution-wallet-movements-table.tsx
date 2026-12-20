"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { Chip } from "@/components/base/badges/chip";
import { Select, SelectItem } from "@/components/base/select/select";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { CopAmount } from "@/components/institution/cop-amount";
import {
  formatWalletMovementDate,
  WALLET_MOVEMENT_KIND_LABEL,
  type InstitutionWalletMovement,
  type InstitutionWalletMovementKind,
} from "@/lib/institution-wallet";

const KIND_FILTERS: Array<{
  id: "all" | InstitutionWalletMovementKind;
  label: string;
}> = [
  { id: "all", label: "Todos los movimientos" },
  { id: "donation", label: WALLET_MOVEMENT_KIND_LABEL.donation },
  { id: "milestone", label: WALLET_MOVEMENT_KIND_LABEL.milestone },
];

export function InstitutionWalletMovementsTable({
  movements,
}: {
  movements: InstitutionWalletMovement[];
}) {
  const [kindFilter, setKindFilter] = useState<
    "all" | InstitutionWalletMovementKind
  >("all");

  const data = useMemo(
    () =>
      kindFilter === "all"
        ? movements
        : movements.filter((movement) => movement.kind === kindFilter),
    [kindFilter, movements],
  );

  const columns = useMemo<ColumnDef<InstitutionWalletMovement>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Movimiento",
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-body-medium text-text-primary">
              {row.original.title}
            </span>
            <Link
              href={`/panel/campanas/${row.original.campaignId}`}
              className="text-caption-1-medium text-text-secondary"
            >
              {row.original.campaignTitle}
            </Link>
          </div>
        ),
      },
      {
        accessorKey: "kind",
        header: "Tipo",
        cell: ({ row }) => (
          <Chip
            variant="caption"
            color={row.original.kind === "donation" ? "lime" : "gray"}
          >
            {WALLET_MOVEMENT_KIND_LABEL[row.original.kind]}
          </Chip>
        ),
      },
      {
        accessorKey: "occurredAt",
        header: "Fecha",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-body-medium text-text-primary">
            {formatWalletMovementDate(row.original.occurredAt)}
          </span>
        ),
      },
      {
        accessorKey: "txHash",
        header: "Comprobante",
        cell: ({ row }) =>
          row.original.txHash ? (
            <TransactionLink hash={row.original.txHash} />
          ) : null,
      },
      {
        accessorKey: "amountCop",
        header: "Monto",
        cell: ({ row }) => (
          <Chip
            variant="subtle"
            color={row.original.kind === "donation" ? "lime" : "gray"}
          >
            {row.original.kind === "milestone" ? "−" : "+"}
            <CopAmount amount={row.original.amountCop} />
          </Chip>
        ),
      },
    ],
    [],
  );

  return (
    <InstitutionDataTable
      ariaLabel="Movimientos de la billetera"
      data={data}
      columns={columns}
      getRowId={(movement) => movement.id}
      resultLabel={(count) =>
        `${count.toLocaleString("es-CO")} ${count === 1 ? "movimiento" : "movimientos"}`
      }
      searchPlaceholder="Buscar"
      matchesQuery={(movement, query) =>
        movement.title.toLowerCase().includes(query) ||
        movement.campaignTitle.toLowerCase().includes(query)
      }
      emptyMessage={
        movements.length === 0
          ? "Todavía no hay movimientos."
          : "Ningún movimiento coincide con los filtros."
      }
      filters={
        <Select
          aria-label="Filtrar por tipo"
          className="shrink-0"
          popoverClassName="min-w-40"
          selectedKey={kindFilter}
          onSelectionChange={(key) =>
            setKindFilter(String(key) as "all" | InstitutionWalletMovementKind)
          }
        >
          {KIND_FILTERS.map((filter) => (
            <SelectItem key={filter.id} id={filter.id} textValue={filter.label}>
              {filter.label}
            </SelectItem>
          ))}
        </Select>
      }
    />
  );
}
