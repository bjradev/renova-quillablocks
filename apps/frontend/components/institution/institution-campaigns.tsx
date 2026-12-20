"use client";

import { RiAddLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelCampaignsLoading } from "@/components/loading/panel-campaigns-loading";
import {
  useCampaignStoreReady,
  useInstitutionCampaigns,
} from "@/hooks/use-campaign-store";
import { usePageReady } from "@/hooks/use-page-ready";

export function InstitutionCampaigns() {
  const { ready, account } = useInstitutionSession();
  const storeReady = useCampaignStoreReady();
  const pageReady = usePageReady(ready && storeReady);
  const campaigns = useInstitutionCampaigns(account?.id ?? "");
  if (!account) return <PanelCampaignsLoading loading />;

  const approved = account.status === "approved";

  return (
    <PanelCampaignsLoading loading={!pageReady}>
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">Campañas</h1>
          <p className="text-body-regular text-text-secondary">
            Crea la solicitud, súbele los documentos y sigue la revisión.
          </p>
        </div>
        {approved ? (
          <ButtonLink href="/panel/campanas/nueva" leadingIcon={RiAddLine} className="w-fit">
            Nueva campaña
          </ButtonLink>
        ) : null}
      </div>
      {approved ? (
        <InstitutionCampaignList campaigns={campaigns} />
      ) : (
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu organización y otorgue el Sello Renova, podrás crear campañas."
          href="/panel"
          action="Volver a la guía"
        />
      )}
    </div>
    </PanelCampaignsLoading>
  );
}
