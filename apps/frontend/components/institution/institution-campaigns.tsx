"use client";

import { InstitutionCampaignList } from "@/components/institution/institution-campaign-list";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { getInstitutionCampaigns } from "@/lib/institution-campaigns";

export function InstitutionCampaigns() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  const approved = account.status === "approved";

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Campañas</h1>
        <p className="text-body-regular text-text-secondary">
          Carga y seguimiento de campañas ambientales.
        </p>
      </div>
      {approved ? (
        <InstitutionCampaignList
          campaigns={getInstitutionCampaigns(account.id)}
          institutionName={account.name}
          verified
        />
      ) : (
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu institución y otorgue el Sello Renova, podrás publicar campañas."
          href="/panel"
          action="Volver a la guía"
        />
      )}
    </div>
  );
}
