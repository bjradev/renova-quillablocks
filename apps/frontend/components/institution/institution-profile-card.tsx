"use client";

import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";

export function InstitutionProfileCard() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  const approved = account.status === "approved";

  return (
    <section className="flex h-fit flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
      <div className="flex flex-col gap-1">
        <h2 className="text-title-3-semibold text-text-primary">Perfil</h2>
        <p className="text-body-regular text-text-secondary">
          Información de la cuenta institucional.
        </p>
      </div>

      <div className="flex items-start gap-3">
        <Avatar size="lg" color="lime" initials={account.initials} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body-medium text-text-primary">{account.name}</p>
          <p className="truncate text-body-regular text-text-secondary">
            {account.email}
          </p>
          <p className="text-body-regular text-text-secondary">{account.city}</p>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-background-secondary-default px-3 py-2.5">
        <StatusDot
          color={approved ? "green" : "yellow"}
          className="mt-1"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <Chip variant="caption" color={approved ? "lime" : "yellow"} className="w-fit">
            {approved ? "Sello Renova activo" : "Pendiente de aprobación"}
          </Chip>
          <p className="text-body-regular text-text-secondary">
            {approved
              ? "Puedes crear campañas y usar plantillas."
              : "Campañas y plantillas se habilitan cuando Renova apruebe la institución."}
          </p>
        </div>
      </div>
    </section>
  );
}
