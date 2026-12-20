"use client";

import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { InstitutionTemplateLibrary } from "@/components/institution/institution-template-library";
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
            Herramientas prácticas para planificar, gestionar y demostrar tu
            impacto.
          </p>
        </div>
        {account.status === "approved" ? (
          <InstitutionTemplateLibrary />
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
