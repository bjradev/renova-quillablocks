"use client";

import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Avatar } from "@/components/base/avatar/avatar";
import { InstitutionOnboarding } from "@/components/institution/institution-onboarding";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";

export function InstitutionHome() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  const approved = account.status === "approved";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Inicio</h1>
        <p className="text-body-regular text-text-secondary">
          Revisa el perfil de tu institución y el estado de aprobación.
        </p>
      </div>

      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <Avatar size="lg" color="lime" initials={account.initials} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-title-3-semibold text-text-primary">
                {account.name}
              </h2>
              <Chip variant="caption" color={approved ? "lime" : "yellow"}>
                {approved ? "Sello Renova activo" : "Pendiente de aprobación"}
              </Chip>
            </div>
            <p className="text-body-regular text-text-secondary">{account.email}</p>
            <p className="text-body-regular text-text-secondary">{account.city}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-background-secondary-default px-3 py-2">
          <StatusDot color={approved ? "green" : "yellow"} />
          <p className="text-body-regular text-text-secondary">
            {approved
              ? "Tu institución puede crear campañas y usar plantillas."
              : "Puedes ver tu perfil y avanzar el onboarding. Campañas y plantillas se habilitan al aprobar."}
          </p>
        </div>
      </section>

      <InstitutionOnboarding />
    </div>
  );
}
