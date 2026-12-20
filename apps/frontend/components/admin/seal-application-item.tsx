import { DetailItem } from "@/components/admin/detail-item";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import {
  type SealApplication,
  type SealApplicationStatus,
} from "@/lib/admin-api";
import { formatWalletMovementDate } from "@/lib/institution-wallet";
import type { KycStatus } from "@/lib/session";

const SEAL_STATUS: Record<
  SealApplicationStatus,
  { label: string; color: ChipColor }
> = {
  submitted: { label: "En revisión", color: "yellow" },
  approved: { label: "Otorgado", color: "lime" },
  changes_requested: { label: "Devuelto", color: "orange" },
  rejected: { label: "Rechazado", color: "rose" },
};

export const KYC_STATUS: Record<
  KycStatus,
  { label: string; color: ChipColor }
> = {
  approved: { label: "Identidad verificada", color: "lime" },
  pending: { label: "Identidad en revisión", color: "yellow" },
  none: { label: "Identidad sin verificar", color: "orange" },
  rejected: { label: "Identidad rechazada", color: "rose" },
  expired: { label: "Verificación vencida", color: "orange" },
};

export function SealApplicationItem({
  application,
}: {
  application: SealApplication;
}) {
  const sealStatus = SEAL_STATUS[application.status];

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-headline-semibold text-text-primary">
          Solicitud de sello
        </h2>
        <Chip variant="caption" color={sealStatus.color}>
          {sealStatus.label}
        </Chip>
      </div>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DetailItem
          label="Enviada"
          value={formatWalletMovementDate(application.submittedAt)}
        />
        <DetailItem
          label="Evaluación de fondos"
          value={application.financePassed ? "Aprobada" : "Pendiente"}
        />
        <DetailItem
          label="Fortalecimiento"
          value={application.trainingCompleted ? "Completo" : "Pendiente"}
        />
      </dl>
      {application.reviewNotes || application.previousNotes ? (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {application.reviewNotes ? (
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-caption-1-medium text-text-secondary">
                Revisión de Renova
              </dt>
              <dd className="text-body-regular wrap-break-word text-text-primary">
                {application.reviewNotes}
              </dd>
            </div>
          ) : null}
          {application.previousNotes ? (
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-caption-1-medium text-text-secondary">
                Lo que pidió Renova antes
              </dt>
              <dd className="text-body-regular wrap-break-word text-text-primary">
                {application.previousNotes}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </section>
  );
}
