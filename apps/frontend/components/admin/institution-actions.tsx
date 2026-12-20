"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RiExternalLinkLine } from "@remixicon/react";
import { ReviewNotesForm } from "@/components/admin/review-notes-form";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import {
  isSealPending,
  reviewSeal,
  setInstitutionSeal,
  setInstitutionSuspension,
  type AdminInstitutionProfile,
  type SealApplication,
} from "@/lib/admin-api";
import { getInstitutionHref } from "@/lib/campaigns";

type Dialog = "suspend" | "revoke" | "return" | "grant" | null;

/** Quitar pide un motivo, que queda en la actividad. Devolver es inmediato. */
export function InstitutionActions({
  profile,
  application,
}: {
  profile: AdminInstitutionProfile;
  application: SealApplication | null;
}) {
  const { getClient } = usePollar();
  const queryClient = useQueryClient();
  const refreshCampaigns = useRefreshCampaigns();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [granting, setGranting] = useState(false);
  const [grantError, setGrantError] = useState<string | null>(null);
  const pendingReview = application ? isSealPending(application) : false;

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["seal-applications"] }),
      queryClient.invalidateQueries({ queryKey: ["seal-history"] }),
      refreshCampaigns(),
    ]);

  const restore = useMutation({
    mutationFn: async (what: "seal" | "suspension") => {
      await (what === "seal"
        ? setInstitutionSeal(getClient(), profile.id, { active: true })
        : setInstitutionSuspension(getClient(), profile.id, {
            suspended: false,
          }));
      await refresh();
    },
  });

  async function grant() {
    if (!application || granting) return;
    setGranting(true);
    setGrantError(null);
    try {
      await reviewSeal(getClient(), application.id, { decision: "approved" });
      await refresh();
      setDialog(null);
    } catch (cause) {
      setGrantError(
        cause instanceof Error ? cause.message : "No pudimos otorgar el sello.",
      );
    } finally {
      setGranting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {profile.sealIssuedAt || profile.sealRevokedAt ? (
          <ButtonLink
            href={getInstitutionHref(profile)}
            variant="secondary"
            size="small"
            trailingIcon={RiExternalLinkLine}
          >
            Ver página pública
          </ButtonLink>
        ) : null}
        {pendingReview ? (
          <>
            <Button
              variant="secondary"
              size="small"
              onClick={() => setDialog("return")}
            >
              Devolver
            </Button>
            <Button size="small" onClick={() => setDialog("grant")}>
              Otorgar sello
            </Button>
          </>
        ) : null}
        {profile.suspendedAt ? (
          <Button
            variant="secondary"
            size="small"
            disabled={restore.isPending}
            onClick={() => restore.mutate("suspension")}
          >
            Reactivar
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="small"
            disabled={restore.isPending}
            onClick={() => setDialog("suspend")}
          >
            Suspender
          </Button>
        )}
        {profile.sealIssuedAt ? (
          <Button
            variant="secondary"
            size="small"
            disabled={restore.isPending}
            onClick={() => setDialog("revoke")}
          >
            Retirar sello
          </Button>
        ) : profile.sealRevokedAt ? (
          <Button
            variant="secondary"
            size="small"
            disabled={restore.isPending}
            onClick={() => restore.mutate("seal")}
          >
            Devolver sello
          </Button>
        ) : null}
      </div>
      {restore.error ? <FormAlert message={restore.error.message} /> : null}

      <Modal
        isOpen={dialog === "suspend" || dialog === "revoke"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        {({ close }) => (
          <>
            <ModalHeader
              title={
                dialog === "revoke"
                  ? "Retirar el sello"
                  : "Suspender temporalmente"
              }
              description={
                dialog === "revoke"
                  ? "No podrá crear campañas nuevas y los donantes verán que ya no tiene sello. Las campañas publicadas siguen abiertas."
                  : "Los donantes verán un aviso en su perfil y en sus campañas. No detiene las donaciones ni los pagos."
              }
            />
            <ModalBody>
              <ReviewNotesForm
                key={dialog}
                plain
                label="Motivo"
                placeholder="Solo lo ve el equipo de Renova."
                emptyMessage="Escribe el motivo."
                submitLabel={
                  dialog === "revoke"
                    ? "Retirar sello"
                    : "Suspender organización"
                }
                onCancel={close}
                onSubmit={async ({ notes }) => {
                  await (dialog === "revoke"
                    ? setInstitutionSeal(getClient(), profile.id, {
                        active: false,
                        reason: notes,
                      })
                    : setInstitutionSuspension(getClient(), profile.id, {
                        suspended: true,
                        reason: notes,
                      }));
                  await refresh();
                  close();
                }}
              />
            </ModalBody>
          </>
        )}
      </Modal>

      <Modal
        isOpen={dialog === "return"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        {({ close }) => (
          <>
            <ModalHeader
              title="Devolver la solicitud"
              description="La organización verá qué debe corregir antes de volver a enviarla."
            />
            <ModalBody>
              <ReviewNotesForm
                plain
                label="Qué debe corregir la organización"
                placeholder="Ej. El documento del responsable no coincide con el nombre."
                submitLabel="Devolver solicitud"
                onCancel={close}
                onSubmit={async ({ notes }) => {
                  if (!application) return;
                  await reviewSeal(getClient(), application.id, {
                    decision: "changes_requested",
                    notes,
                  });
                  await refresh();
                  close();
                }}
              />
            </ModalBody>
          </>
        )}
      </Modal>

      <Modal
        isOpen={dialog === "grant"}
        onOpenChange={(open) => {
          if (!open) {
            setDialog(null);
            setGrantError(null);
          }
        }}
      >
        {({ close }) => (
          <>
            <ModalHeader
              title="Otorgar el sello"
              description="Podrá crear campañas y los donantes verán el Sello Renova en su perfil."
            />
            {grantError ? (
              <ModalBody>
                <FormAlert message={grantError} />
              </ModalBody>
            ) : null}
            <ModalFooter>
              <Button variant="secondary" size="small" onClick={close}>
                Cancelar
              </Button>
              <Button
                size="small"
                leadingIcon={granting ? ButtonSpinner : undefined}
                aria-busy={granting || undefined}
                onClick={() => void grant()}
              >
                Otorgar sello
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </div>
  );
}
