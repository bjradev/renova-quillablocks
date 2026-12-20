"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { Chip } from "@/components/base/badges/chip";
import { formatPoints, type PointsRedemption } from "@/lib/institution-points";

function formatRedemptionDate(value: string) {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export function InstitutionPointsHistory({
  redemptions,
}: {
  redemptions: PointsRedemption[];
}) {
  const columns = useMemo<ColumnDef<PointsRedemption>[]>(
    () => [
      {
        accessorKey: "productName",
        header: "Producto",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary">
            {row.original.productName}
          </span>
        ),
      },
      {
        accessorKey: "partner",
        header: "Aliado",
        cell: ({ row }) => (
          <span className="text-body-medium text-text-primary">
            {row.original.partner}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Fecha",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-body-medium text-text-primary">
            {formatRedemptionDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        accessorKey: "points",
        header: "Puntos",
        cell: ({ row }) => (
          <Chip variant="subtle" color="gray">
            {formatPoints(row.original.points)}
          </Chip>
        ),
      },
    ],
    [],
  );

  return (
    <InstitutionDataTable
      ariaLabel="Historial de canjes"
      data={redemptions}
      columns={columns}
      getRowId={(redemption) => redemption.id}
      resultLabel={(count) =>
        `${count.toLocaleString("es-CO")} ${count === 1 ? "canje" : "canjes"}`
      }
      searchPlaceholder="Buscar"
      matchesQuery={(redemption, query) =>
        redemption.productName.toLowerCase().includes(query) ||
        redemption.partner.toLowerCase().includes(query)
      }
      emptyMessage="Aún no has canjeado puntos en la tienda de afiliados."
      minWidthClassName="min-w-[640px]"
    />
  );
}
