"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { InstitutionsTable } from "@/components/admin/institutions-table";
import { InstitutionDataTable } from "@/components/application/data-table/institution-data-table";
import { TextCell } from "@/components/application/data-table/text-cell";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { ButtonLink } from "@/components/base/buttons/button";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { CopAmount } from "@/components/institution/cop-amount";
import { useEvidence } from "@/hooks/use-admin";
import type {
  AdminActivity,
  AdminCampaign,
  AdminDonation,
  AdminOverview,
  EvidenceReview,
} from "@/lib/admin-api";
import {
  CAMPAIGN_STATUS_LABEL,
  getFundingPercentage,
  type CampaignStatus,
} from "@/lib/campaigns";
import {
  formatCurrencyUsdc,
  formatWalletMovementDate,
} from "@/lib/institution-wallet";

const CAMPAIGN_STATUS_COLOR: Record<CampaignStatus, ChipColor> = {
  draft: "gray",
  in_review: "yellow",
  changes_requested: "orange",
  active: "lime",
  awaiting_evidence: "blue",
  completed: "gray",
  rejected: "rose",
  cancelled: "rose",
};

const ACTION_LABEL: Record<string, string> = {
  "institution.registered": "Organización registrada",
  "seal.requested": "Sello solicitado",
  "seal.approved": "Sello otorgado",
  "seal.changes_requested": "Solicitud de sello devuelta",
  "seal.revoked": "Sello retirado",
  "seal.restored": "Sello devuelto",
  "institution.suspended": "Organización suspendida",
  "institution.reactivated": "Organización reactivada",
  "campaign.submitted": "Campaña enviada a revisión",
  "campaign.approved": "Campaña aprobada",
  "campaign.changes_requested": "Campaña devuelta",
  "campaign.rejected": "Campaña rechazada",
  "campaign.finished": "Recaudo cerrado",
  "campaign.deleted": "Campaña eliminada",
  "evidence.approved": "Evidencia aprobada",
  "evidence.changes_requested": "Ajustes pedidos a la evidencia",
  "evidence.published": "Archivo visible para donantes",
  "evidence.hidden": "Archivo oculto para donantes",
  "milestone.released": "Pago liberado",
  "certificate.issued": "Certificado emitido",
  "role.granted": "Permiso otorgado",
};

const DATE_TIME = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
});

const actionLabel = (item: AdminActivity) =>
  ACTION_LABEL[item.action] ?? item.action;
const donorLabel = (item: AdminDonation) =>
  item.fromRenova
    ? "Renova"
    : (item.donorEmail ??
      `${item.donorAddress.slice(0, 4)}…${item.donorAddress.slice(-4)}`);
const includes = (query: string, ...values: (string | null)[]) =>
  values.some((value) => value?.toLowerCase().includes(query));

const CAMPAIGN_COLUMNS: ColumnDef<AdminCampaign>[] = [
  {
    accessorKey: "title",
    header: "Campaña",
    cell: ({ row }) => (
      <TextCell detail={row.original.institutionName}>{row.original.title}</TextCell>
    ),
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => (
      <Chip
        variant="caption"
        color={CAMPAIGN_STATUS_COLOR[row.original.status]}
      >
        {CAMPAIGN_STATUS_LABEL[row.original.status]}
      </Chip>
    ),
  },
  {
    accessorKey: "raisedCop",
    header: "Recaudado",
    cell: ({ row: { original } }) => (
      <TextCell
        detail={
          <>
            {getFundingPercentage(original.raisedCop, original.goalCop)}% de{" "}
            <CopAmount amount={original.goalCop} />
          </>
        }
      >
        <CopAmount amount={original.raisedCop} />
      </TextCell>
    ),
  },
  {
    accessorKey: "releasedCop",
    header: "Liberado",
    cell: ({ row: { original } }) => (
      <TextCell
        detail={`${original.paidMilestones} de ${original.milestones} entregables`}
      >
        <CopAmount amount={original.releasedCop} />
      </TextCell>
    ),
  },
  {
    accessorKey: "donors",
    header: "Donantes",
    cell: ({ row }) => <TextCell>{row.original.donors}</TextCell>,
  },
];

const DONATION_COLUMNS: ColumnDef<AdminDonation>[] = [
  {
    id: "donor",
    accessorFn: donorLabel,
    header: "Donante",
    cell: ({ row }) => (
      <TextCell detail={row.original.campaignTitle}>
        {donorLabel(row.original)}
      </TextCell>
    ),
  },
  {
    accessorKey: "amountCop",
    header: "Monto",
    cell: ({ row }) => (
      <TextCell detail={formatCurrencyUsdc(row.original.amountUsdc)}>
        <CopAmount amount={row.original.amountCop} />
      </TextCell>
    ),
  },
  {
    accessorKey: "confirmedAt",
    header: "Fecha",
    cell: ({ row }) => (
      <TextCell>{formatWalletMovementDate(row.original.confirmedAt)}</TextCell>
    ),
  },
  {
    accessorKey: "certificateNumber",
    header: "Certificado",
    cell: ({ row }) => (
      <TextCell>
        {row.original.certificateNumber
          ? `N.º ${String(row.original.certificateNumber).padStart(6, "0")}`
          : "Sin pedir"}
      </TextCell>
    ),
  },
  {
    id: "tx",
    enableSorting: false,
    header: "Comprobante",
    cell: ({ row }) => <TransactionLink hash={row.original.txHash} />,
  },
];

const PAYMENT_COLUMNS: ColumnDef<EvidenceReview>[] = [
  {
    accessorKey: "milestoneTitle",
    header: "Entregable",
    cell: ({ row }) => (
      <TextCell detail={row.original.campaignTitle}>
        {row.original.milestoneTitle}
      </TextCell>
    ),
  },
  {
    accessorKey: "amountCop",
    header: "Monto",
    cell: ({ row }) => (
      <TextCell detail={formatCurrencyUsdc(row.original.amountUsdc)}>
        <CopAmount amount={row.original.amountCop} />
      </TextCell>
    ),
  },
  {
    accessorKey: "releasedAt",
    header: "Fecha",
    cell: ({ row }) => (
      <TextCell>
        {row.original.releasedAt
          ? formatWalletMovementDate(row.original.releasedAt)
          : null}
      </TextCell>
    ),
  },
  {
    id: "evidence",
    accessorFn: (item) => item.files.filter((file) => file.isPublic).length,
    header: "Evidencia",
    cell: ({ row: { original } }) => {
      const visible = original.files.filter((file) => file.isPublic).length;
      return (
        <Chip variant="caption" color={visible > 0 ? "lime" : "yellow"}>
          {visible > 0
            ? `${visible} de ${original.files.length} visibles`
            : "Nada visible"}
        </Chip>
      );
    },
  },
  {
    id: "tx",
    enableSorting: false,
    header: "Comprobante",
    cell: ({ row }) =>
      row.original.releaseTxHash ? (
        <TransactionLink hash={row.original.releaseTxHash} />
      ) : null,
  },
  {
    id: "actions",
    enableSorting: false,
    header: "Detalle",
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
];

const ACTIVITY_COLUMNS: ColumnDef<AdminActivity>[] = [
  {
    id: "action",
    accessorFn: actionLabel,
    header: "Qué pasó",
    cell: ({ row }) => (
      <TextCell detail={row.original.subject}>{actionLabel(row.original)}</TextCell>
    ),
  },
  {
    accessorKey: "actorEmail",
    header: "Quién",
    cell: ({ row }) => <TextCell>{row.original.actorEmail ?? "Sin correo"}</TextCell>,
  },
  {
    accessorKey: "createdAt",
    header: "Cuándo",
    cell: ({ row }) => (
      <TextCell>{DATE_TIME.format(new Date(row.original.createdAt))}</TextCell>
    ),
  },
];

const countLabel = (one: string, many: string) => (count: number) =>
  `${count.toLocaleString("es-CO")} ${count === 1 ? one : many}`;
const emptyMessage = (items: unknown[], message: string) =>
  items.length === 0 ? message : "Nada coincide con la búsqueda.";

export function AdminRecords({ overview }: { overview: AdminOverview }) {
  const { campaigns, institutions, donations, activity } = overview;
  const payments = (useEvidence().data ?? [])
    .filter((item) => item.status === "released")
    .sort((a, b) => (b.releasedAt ?? "").localeCompare(a.releasedAt ?? ""));

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-title-2-medium text-text-primary">Registros</h2>
      <Tabs defaultSelectedKey="campaigns">
        <div className="overflow-x-auto [scrollbar-width:none]">
          <div className="w-max min-w-full">
            <TabList aria-label="Registros de la plataforma">
              <Tab id="campaigns" count={campaigns.length}>
                Campañas
              </Tab>
              <Tab id="institutions" count={institutions.length}>
                Organizaciones
              </Tab>
              <Tab id="donations" count={overview.totals.donations}>
                Donaciones
              </Tab>
              <Tab id="payments" count={payments.length}>
                Pagos
              </Tab>
              <Tab id="activity">Actividad</Tab>
            </TabList>
          </div>
        </div>
        <TabPanel id="campaigns">
          <InstitutionDataTable
            ariaLabel="Campañas"
            data={campaigns}
            columns={CAMPAIGN_COLUMNS}
            getRowId={(item) => item.id}
            resultLabel={countLabel("campaña", "campañas")}
            searchPlaceholder="Buscar"
            matchesQuery={(item, query) =>
              includes(query, item.title, item.institutionName)
            }
            emptyMessage={emptyMessage(campaigns, "Todavía no hay campañas.")}
          />
        </TabPanel>
        <TabPanel id="institutions">
          <InstitutionsTable items={institutions} />
        </TabPanel>
        <TabPanel id="donations">
          <InstitutionDataTable
            ariaLabel="Donaciones"
            data={donations}
            columns={DONATION_COLUMNS}
            getRowId={(item) => item.id}
            resultLabel={countLabel("donación", "donaciones")}
            searchPlaceholder="Buscar"
            matchesQuery={(item, query) =>
              includes(
                query,
                item.campaignTitle,
                item.donorEmail,
                item.donorAddress,
              )
            }
            emptyMessage={emptyMessage(donations, "Todavía no hay donaciones.")}
          />
        </TabPanel>
        <TabPanel id="payments">
          <InstitutionDataTable
            ariaLabel="Pagos a organizaciones"
            data={payments}
            columns={PAYMENT_COLUMNS}
            getRowId={(item) => item.id}
            resultLabel={countLabel("pago", "pagos")}
            searchPlaceholder="Buscar"
            matchesQuery={(item, query) =>
              includes(
                query,
                item.milestoneTitle,
                item.campaignTitle,
                item.institutionName,
              )
            }
            emptyMessage={emptyMessage(payments, "Todavía no hay pagos.")}
            minWidthClassName="min-w-[860px]"
          />
        </TabPanel>
        <TabPanel id="activity">
          <InstitutionDataTable
            ariaLabel="Actividad"
            data={activity}
            columns={ACTIVITY_COLUMNS}
            getRowId={(item) => String(item.id)}
            resultLabel={countLabel("registro", "registros")}
            searchPlaceholder="Buscar"
            matchesQuery={(item, query) =>
              includes(query, actionLabel(item), item.subject, item.actorEmail)
            }
            emptyMessage={emptyMessage(activity, "Todavía no hay actividad.")}
          />
        </TabPanel>
      </Tabs>
    </section>
  );
}
