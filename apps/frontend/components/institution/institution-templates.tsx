"use client";

import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelTemplatesLoading } from "@/components/loading/panel-templates-loading";
import { usePageReady } from "@/hooks/use-page-ready";

export function InstitutionTemplates() {
  const { ready, account } = useInstitutionSession();
  const pageReady = usePageReady(ready);
  if (!account) return <PanelTemplatesLoading loading />;

  return (
    <PanelTemplatesLoading loading={!pageReady}>
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Plantillas</h1>
        <p className="text-body-regular text-text-secondary">
          Plantillas para estructurar campañas, evidencias e informes.
        </p>
      </div>
      {account.status === "approved" ? (
        <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <p className="text-body-regular text-text-secondary">
            Pronto vas a poder partir de plantillas de meta, presupuesto y hitos
            de pago.
          </p>
        </section>
      ) : (
        <InstitutionLockedNotice
          title="Plantillas bloqueadas"
          description="Las plantillas se habilitan junto con las campañas, después de la aprobación."
          href="/panel"
          action="Ver estado de aprobación"
        />
      )}
    </div>
    </PanelTemplatesLoading>
  );
}
