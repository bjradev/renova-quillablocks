"use client";

import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { InstitutionIdentityStep } from "@/components/institution/institution-identity-step";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { InstitutionResponsibleStep } from "@/components/institution/institution-responsible-step";
import { InstitutionSealStep } from "@/components/institution/institution-seal-step";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelSealLoading } from "@/components/loading/panel-seal-loading";
import { useOnboarding } from "@/hooks/use-onboarding";
import { usePageReady } from "@/hooks/use-page-ready";

export function InstitutionSealRequest() {
  const { ready, user, account, session } = useInstitutionSession();
  const { submitSeal } = useOnboarding();
  const pageReady = usePageReady(ready);
  const { mutate, isPending, error } = useMutation({ mutationFn: submitSeal });

  if (!user || !account || !session) return <PanelSealLoading loading />;

  const { financePassed, strengtheningCompleted, responsibleReady, sealSubmitted } =
    session.progress;
  const approved = account.status === "approved";
  const locked = approved || sealSubmitted;
  const status = user.institution?.status;
  const returned = status === "changes_requested" || status === "rejected";
  const reviewNotes = returned ? user.institution?.reviewNotes : null;

  return (
    <PanelSealLoading loading={!pageReady}>
      <div className="flex w-full min-w-0 flex-col gap-7">
        <div className="flex flex-col gap-1 border-b border-separator-border pb-5">
          <h1 className="text-title-1-semibold text-text-primary">
            Sello Renova
          </h1>
          <p className="text-body-regular text-text-secondary">
            Cuéntanos quién responde por la organización y envía la solicitud.
          </p>
        </div>

        {!locked && !(financePassed && strengtheningCompleted) ? (
          <InstitutionLockedNotice
            title={
              financePassed
                ? "Primero completa el fortalecimiento"
                : "Primero completa la evaluación de fondos"
            }
            description="La solicitud se abre cuando apruebas la evaluación de fondos y ves todos los videos."
            href={financePassed ? "/panel/fortalecimiento" : "/panel"}
            action={financePassed ? "Ir a fortalecimiento" : "Ir al onboarding"}
          />
        ) : (
          <>
            <InstitutionResponsibleStep
              profile={user.profile}
              locked={locked}
            />
            <InstitutionIdentityStep
              hasProfile={Boolean(user.profile)}
              required={user.kycRequired}
            />

            <InstitutionSealStep
              stepNumber={3}
              divided
              title="Solicitud del sello"
              description={
                approved
                  ? "Tu organización ya cuenta con el Sello Renova."
                  : sealSubmitted
                    ? "El equipo de Renova está revisando tu organización."
                    : returned
                      ? "Renova revisó tu solicitud y necesita ajustes. Corrígelos y envíala de nuevo."
                      : "El equipo de Renova revisa tu información y decide si otorga el sello."
              }
              status={
                approved
                  ? "Aprobado"
                  : sealSubmitted
                    ? "En revisión"
                    : returned
                      ? "Con ajustes"
                      : "Sin enviar"
              }
              statusColor={
                approved ? "lime" : sealSubmitted ? "blue" : returned ? "rose" : "neutral"
              }
            >
              {reviewNotes ? (
                <p className="rounded-2xl bg-background-secondary-default px-4 py-3 text-body-regular text-text-primary">
                  {reviewNotes}
                </p>
              ) : null}
              {error ? <FormAlert message={error.message} /> : null}
              {locked ? null : (
                <div className="flex flex-col gap-2">
                  <Button
                    className="w-fit"
                    disabled={!responsibleReady}
                    leadingIcon={isPending ? ButtonSpinner : undefined}
                    aria-busy={isPending || undefined}
                    aria-describedby={
                      responsibleReady ? undefined : "seal-pending-hint"
                    }
                    onClick={() => {
                      if (!isPending) mutate();
                    }}
                  >
                    {isPending ? "Enviando solicitud" : "Enviar solicitud"}
                  </Button>
                  {responsibleReady ? null : (
                    <p
                      id="seal-pending-hint"
                      className="text-caption-1-medium text-text-secondary"
                    >
                      Completa los datos del responsable y su verificación para
                      enviarla.
                    </p>
                  )}
                </div>
              )}
            </InstitutionSealStep>
          </>
        )}
      </div>
    </PanelSealLoading>
  );
}
