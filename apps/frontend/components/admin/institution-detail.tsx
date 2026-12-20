"use client";

import { RiArrowLeftLine } from "@remixicon/react";
import { InstitutionActions } from "@/components/admin/institution-actions";
import { InstitutionCampaignsTable } from "@/components/admin/institution-campaigns-table";
import { InstitutionOrganizationPanel } from "@/components/admin/institution-organization-panel";
import { SealApplicationItem } from "@/components/admin/seal-application-item";
import { SealHistory } from "@/components/admin/seal-history";
import { ButtonLink } from "@/components/base/buttons/button";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { LoadError } from "@/components/campaigns/load-error";
import { InstitutionNotice } from "@/components/institutions/institution-notice";
import { InstitutionProfile } from "@/components/institutions/institution-profile";
import { useAdminInstitution, useSealApplications } from "@/hooks/use-admin";
import { isSealPending, sealApplicationForInstitution } from "@/lib/admin-api";
import { formatWalletMovementDate } from "@/lib/institution-wallet";

export function InstitutionDetail({ id }: { id: string }) {
  const { data: profile, error, refetch } = useAdminInstitution(id);
  const seals = useSealApplications();
  const application = seals.data
    ? sealApplicationForInstitution(seals.data, id)
    : null;
  const responsible = profile?.responsible ?? application?.responsible ?? null;
  const defaultTab =
    application && isSealPending(application) ? "seal" : "organization";

  return (
    <div className="flex w-full flex-col gap-6">
      <ButtonLink
        href="/admin/organizaciones"
        variant="secondary"
        size="small"
        leadingIcon={RiArrowLeftLine}
        className="w-fit"
      >
        Volver a organizaciones
      </ButtonLink>
      {error || seals.error ? (
        <LoadError
          message={
            (error ?? seals.error)?.message ??
            "No pudimos cargar la organización."
          }
          onRetry={() => {
            void refetch();
            void seals.refetch();
          }}
        />
      ) : !profile || !seals.data ? (
        <div
          aria-busy
          className="h-64 rounded-3xl bg-background-secondary-default"
        />
      ) : (
        <>
          <div className="flex justify-end">
            <InstitutionActions profile={profile} application={application} />
          </div>
          <div className="flex flex-col gap-6">
            <InstitutionProfile
              compact
              profile={profile}
              notices={
                <>
                  {profile.suspendedAt ? (
                    <InstitutionNotice>
                      Suspendida el{" "}
                      {formatWalletMovementDate(profile.suspendedAt)}. Motivo:{" "}
                      {profile.suspensionReason}
                    </InstitutionNotice>
                  ) : null}
                  {profile.sealRevokedAt ? (
                    <InstitutionNotice>
                      Sello retirado el{" "}
                      {formatWalletMovementDate(profile.sealRevokedAt)}. Motivo:{" "}
                      {profile.sealRevocationReason}
                    </InstitutionNotice>
                  ) : null}
                </>
              }
            />
          </div>
          <Tabs defaultSelectedKey={defaultTab}>
            <div className="overflow-x-auto [scrollbar-width:none]">
              <div className="w-max min-w-full">
                <TabList aria-label="Ficha de la organización">
                  <Tab id="organization">Organización</Tab>
                  {application ? <Tab id="seal">Sello</Tab> : null}
                  <Tab id="campaigns" count={profile.campaigns.length}>
                    Campañas
                  </Tab>
                  {application ? <Tab id="history">Historial</Tab> : null}
                </TabList>
              </div>
            </div>
            <TabPanel id="organization">
              <InstitutionOrganizationPanel
                profile={profile}
                responsible={responsible}
              />
            </TabPanel>
            {application ? (
              <TabPanel id="seal">
                <SealApplicationItem application={application} />
              </TabPanel>
            ) : null}
            <TabPanel id="campaigns">
              <InstitutionCampaignsTable campaigns={profile.campaigns} />
            </TabPanel>
            {application ? (
              <TabPanel id="history">
                <SealHistory applicationId={application.id} />
              </TabPanel>
            ) : null}
          </Tabs>
        </>
      )}
    </div>
  );
}
