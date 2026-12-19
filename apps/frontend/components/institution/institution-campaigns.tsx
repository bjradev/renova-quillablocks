"use client";

import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";

export function InstitutionCampaigns() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Campañas</h1>
        <p className="text-body-regular text-text-secondary">
          Carga y seguimiento de campañas ambientales.
        </p>
      </div>
      {account.status === "approved" ? (
        <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <p className="text-body-regular text-text-secondary">
            Aún no hay campañas cargadas. Esta sección quedará lista para crear
            la primera cuando conectemos el flujo de publicación.
          </p>
        </section>
      ) : (
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu institución y otorgue el Sello Renova, podrás publicar campañas."
          href="/panel"
          action="Ver estado de aprobación"
        />
      )}
    </div>
  );
}
