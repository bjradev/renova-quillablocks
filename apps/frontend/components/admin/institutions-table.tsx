"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { TextCell } from "@/components/application/data-table/text-cell";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { ButtonLink } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { CopAmount } from "@/components/institution/cop-amount";
import { useSealApplications } from "@/hooks/use-admin";
import {
  sealApplicationForInstitution,
  type AdminInstitution,
  type InstitutionStatus,
} from "@/lib/admin-api";
import { formatWalletMovementDate } from "@/lib/institution-wallet";
import type { KycStatus } from "@/lib/session";

export const INSTITUTION_STATUS: Record<
  InstitutionStatus,
  { label: string; color: ChipColor }
> = {
  pending: { label: "En preparación", color: "gray" },
  in_review: { label: "Sello en revisión", color: "yellow" },
  changes_requested: { label: "Debe corregir", color: "orange" },
  rejected: { label: "Rechazada", color: "rose" },
  approved: { label: "Con sello", color: "lime" },
  revoked: { label: "Sello retirado", color: "rose" },
};

const KYC: Record<KycStatus, { label: string; color: ChipColor }> = {
  approved: { label: "Verificada", color: "lime" },
  pending: { label: "En revisión", color: "yellow" },
  none: { label: "Sin verificar", color: "orange" },
  rejected: { label: "Rechazada", color: "rose" },
  expired: { label: "Vencida", color: "orange" },
};

const STATUS_FILTERS: Array<{
  id: "all" | InstitutionStatus;
  label: string;
}> = [
  { id: "all", label: "Todos" },
  { id: "in_review", label: "Sello en revisión" },
  { id: "pending", label: "En preparación" },
  { id: "changes_requested", label: "Debe corregir" },
  { id: "approved", label: "Con sello" },
  { id: "rejected", label: "Rechazada" },
  { id: "revoked", label: "Sello retirado" },
];

type OrganizationRow = AdminInstitution & {
  responsibleName: string | null;
  kycStatus: KycStatus | null;
};

export function InstitutionsTable({
  items,
  initialFilter = "all",
}: {
  items: AdminInstitution[];
  initialFilter?: "all" | InstitutionStatus;
}) {
  const seals = useSealApplications();
  const [statusFilter, setStatusFilter] = useState<"all" | InstitutionStatus>(
    initialFilter,
  );

  const rows = useMemo<OrganizationRow[]>(
    () =>
      items.map((item) => {
        const application = seals.data
          ? sealApplicationForInstitution(seals.data, item.id)
          : null;
        return {
          ...item,
          responsibleName: application?.responsible?.name ?? null,
          kycStatus: application?.responsible?.kycStatus ?? null,
        };
      }),
    [items, seals.data],
  );

  const data = useMemo(() => {
    if (statusFilter === "all") return rows;
    return rows.filter((item) => item.status === statusFilter);
  }, [rows, statusFilter]);

  const columns = useMemo<ColumnDef<OrganizationRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Organización",
        cell: ({ row }) => (
          <TextCell detail={row.original.contactEmail}>
            {row.original.name}
          </TextCell>
        ),
      },
      {
        accessorFn: (item) => item.responsibleName ?? "",
        id: "responsible",
        header: "Responsable",
        cell: ({ row }) => (
          <TextCell>{row.original.responsibleName ?? "Sin responsable"}</TextCell>
        ),
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => {
          const { label, color } = INSTITUTION_STATUS[row.original.status];
          return (
            <div className="flex flex-wrap gap-1.5">
              <Chip variant="caption" color={color}>
                {label}
              </Chip>
              {row.original.suspended ? (
                <Chip variant="caption" color="rose">
                  Suspendida
                </Chip>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorFn: (item) => item.kycStatus ?? "none",
        id: "kyc",
        header: "Identidad",
        cell: ({ row }) => {
          const status = row.original.kycStatus;
          if (!status) {
            return (
              <Chip variant="caption" color="orange">
                Sin responsable
              </Chip>
            );
          }
          const kyc = KYC[status];
          return (
            <Chip variant="caption" color={kyc.color}>
              {kyc.label}
            </Chip>
          );
        },
      },
      {
        accessorKey: "campaigns",
        header: "Campañas",
        cell: ({ row }) => <TextCell>{row.original.campaigns}</TextCell>,
      },
      {
        accessorKey: "raisedCop",
        header: "Recaudado",
        cell: ({ row }) => (
          <TextCell>
            <CopAmount amount={row.original.raisedCop} />
          </TextCell>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Registro",
        cell: ({ row }) => (
          <TextCell>{formatWalletMovementDate(row.original.createdAt)}</TextCell>
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "Detalle",
        cell: ({ row }) => (
          <ButtonLink
            href={`/admin/organizaciones/${row.original.id}`}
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
      ariaLabel="Organizaciones"
      data={data}
      columns={columns}
      getRowId={(item) => item.id}
      resultLabel={(count) =>
        `${count.toLocaleString("es-CO")} ${count === 1 ? "organización" : "organizaciones"}`
      }
      searchPlaceholder="Buscar"
      matchesQuery={(item, query) =>
        item.name.toLowerCase().includes(query) ||
        item.contactEmail.toLowerCase().includes(query) ||
        (item.responsibleName?.toLowerCase().includes(query) ?? false)
      }
      emptyMessage={
        items.length === 0
          ? "Todavía no hay organizaciones."
          : "Ninguna organización coincide con los filtros."
      }
      minWidthClassName="min-w-[1080px]"
      filters={
        <Select
          aria-label="Filtrar por estado"
          className="shrink-0"
          popoverClassName="min-w-44"
          selectedKey={statusFilter}
          onSelectionChange={(key) =>
            setStatusFilter(String(key) as "all" | InstitutionStatus)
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
