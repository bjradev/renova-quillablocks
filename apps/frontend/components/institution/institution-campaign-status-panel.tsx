"use client";

import { useState } from "react";
import {
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiDraftLine,
  RiFileTextLine,
  RiFileWarningLine,
  RiTimeLine,
  RiUploadCloud2Line,
} from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { InstitutionCampaignFileUpload } from "@/components/institution/institution-campaign-file-upload";
import {
  CampaignReviewHistory,
  InstitutionCampaignReviewForm,
} from "@/components/institution/institution-campaign-review-form";
import { fileToCampaignImage } from "@/lib/campaign-image";
import { addCampaignEvidence, completeCampaign } from "@/lib/campaign-store";
import { formatActivityDate, type Campaign } from "@/lib/campaigns";
import { waitForPaint } from "@/lib/wait-for-paint";
import { cx } from "@/utils/cx";

export function InstitutionCampaignStatusPanel({
  campaign,
}: {
  campaign: Campaign;
}) {
  const [composerOpen, setComposerOpen] = useState(
    campaign.status === "changes_requested",
  );
  const [pending, setPending] = useState<"evidence" | "close" | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (campaign.status === "active") return null;

  const decision = campaign.reviewDecision;

  async function runEvidenceAction(
    kind: "evidence" | "close",
    action: () => unknown | Promise<unknown>,
  ) {
    if (pending) return;
    setPending(kind);
    try {
      await waitForPaint();
      await action();
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo actualizar la campaña.",
      );
    } finally {
      setPending(null);
    }
  }

  if (campaign.status === "draft") {
    return (
      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-blue-background text-status-blue-text">
            <RiDraftLine className="size-5" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">
              Esta solicitud todavía es un borrador
            </h2>
            <p className="text-body-regular text-text-secondary">
              Aún no ha sido enviada a revisión ni aparece en el sitio público.
              Completa el presupuesto, los hitos y los documentos para enviarla.
            </p>
          </div>
        </div>
        <ButtonLink
          href={`/panel/campanas/nueva?draft=${campaign.id}`}
          className="w-fit"
        >
          Continuar solicitud
        </ButtonLink>
      </section>
    );
  }

  if (campaign.status === "in_review") {
    const responses = decision?.responses ?? [];
    const latest = responses[responses.length - 1];

    return (
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-notification-information-background text-notification-information-foreground">
            <RiTimeLine className="size-5" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">
              {latest?.kind === "appeal"
                ? "Tu apelación está siendo revisada por Renova"
                : latest?.kind === "documentation_response"
                  ? "Recibimos tu documentación adicional"
                  : "El equipo de Renova está revisando esta solicitud"}
            </h2>
            <p className="text-body-regular text-text-secondary">
              Cuando la aprueben, la campaña se publicará para recibir donaciones.
              Mientras tanto no aparece en el sitio público.
            </p>
          </div>
        </div>
        {decision?.reason ? (
          <div className="rounded-2xl bg-background-secondary-default p-3.5">
            <p className="text-caption-1-semibold text-text-secondary">
              Observación previa ({formatActivityDate(decision.decidedAt)})
            </p>
            <p className="mt-0.5 text-body-medium text-text-primary">
              {decision.reason}
            </p>
          </div>
        ) : null}
        <CampaignReviewHistory responses={responses} />
      </section>
    );
  }

  if (campaign.status === "completed") {
    return (
      <section className="flex items-start gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-notification-success-background text-notification-success-foreground">
          <RiCheckboxCircleFill className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-headline-semibold text-text-primary">
            Campaña completada y verificada
          </h2>
          <p className="text-body-regular text-text-secondary">
            El cierre fue confirmado con {campaign.evidence.length}{" "}
            {campaign.evidence.length === 1
              ? "evidencia cargada"
              : "evidencias cargadas"}{" "}
            y todos los hitos aplicables quedaron habilitados en tu billetera.
          </p>
        </div>
      </section>
    );
  }

  if (campaign.status === "awaiting_evidence") {
    return (
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-yellow-background text-status-yellow-text">
            <RiUploadCloud2Line className="size-5" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">
              Carga la evidencia de cierre
            </h2>
            <p className="text-body-regular text-text-secondary">
              La campaña finalizó su recaudo. Sube las evidencias de ejecución
              para cerrarla y habilitar el último hito de pago.
            </p>
          </div>
        </div>
        <InstitutionCampaignFileUpload
          onUploadComplete={(file) => {
            void runEvidenceAction("evidence", async () => {
              let previewUrl: string | undefined;
              if (file.type.startsWith("image/")) {
                try {
                  previewUrl = await fileToCampaignImage(file);
                } catch {
                  previewUrl = undefined;
                }
              }
              addCampaignEvidence(campaign.id, {
                name: file.name,
                size: file.size,
                previewUrl,
              });
            });
          }}
        />
        {campaign.evidence.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {campaign.evidence.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-button-default bg-background-secondary-default px-2.5 py-1 text-caption-1-medium text-text-primary"
              >
                <RiFileTextLine
                  className="size-3.5 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span className="max-w-56 truncate">{item.name}</span>
                <span className="text-text-tertiary">
                  {formatFileSize(item.size)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        {error ? (
          <p className="text-body-regular text-text-error-primary" role="alert">
            {error}
          </p>
        ) : null}
        <Button
          className="w-fit"
          disabled={campaign.evidence.length === 0}
          leadingIcon={pending === "close" ? ButtonSpinner : undefined}
          aria-busy={pending === "close" || undefined}
          onClick={() =>
            void runEvidenceAction("close", () => completeCampaign(campaign.id))
          }
        >
          {pending === "close" ? "Cerrando campaña" : "Cerrar campaña"}
        </Button>
      </section>
    );
  }

  const isDocsRequest = campaign.status === "changes_requested";
  const isRejected = campaign.status === "rejected";
  const Icon = isDocsRequest ? RiFileWarningLine : RiCloseCircleFill;
  const heading = isDocsRequest
    ? "Falta documentación para continuar"
    : isRejected
      ? "Tu propuesta fue rechazada"
      : "Esta campaña fue cancelada";
  const ctaLabel = isDocsRequest
    ? "Responder y adjuntar documentación"
    : isRejected
      ? "Apelar decisión"
      : "Apelar cancelación";

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={cx(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              isDocsRequest
                ? "bg-status-orange-background text-status-orange-text"
                : "bg-notification-error-background text-notification-error-foreground",
            )}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">
              {heading}
            </h2>
            {decision ? (
              <p className="text-body-medium text-text-primary">
                Motivo: {decision.reason}
              </p>
            ) : null}
            {decision?.details ? (
              <p className="text-body-regular text-text-secondary">
                {decision.details}
              </p>
            ) : null}
            {decision ? (
              <p className="text-caption-1-medium text-text-tertiary">
                {decision.reviewerName ? `${decision.reviewerName} · ` : ""}
                {formatActivityDate(decision.decidedAt)}
              </p>
            ) : null}
          </div>
        </div>
        {!composerOpen ? (
          <Button
            className="w-fit shrink-0"
            onClick={() => setComposerOpen(true)}
          >
            {ctaLabel}
          </Button>
        ) : null}
      </div>

      {decision?.missingItems && decision.missingItems.length > 0 ? (
        <div className="flex flex-col gap-2 rounded-2xl bg-background-secondary-default p-4">
          <p className="text-caption-1-semibold text-text-secondary">
            {isDocsRequest
              ? "Documentos u observaciones pendientes"
              : "Puntos señalados en la revisión"}
          </p>
          <ul className="flex flex-col gap-2">
            {decision.missingItems.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-0.5 rounded-xl bg-background-primary-default p-3 shadow-card"
              >
                <span className="text-body-medium text-text-primary">
                  {item.label}
                </span>
                <span className="text-body-2-regular text-text-secondary">
                  {item.detail}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {composerOpen ? (
        <InstitutionCampaignReviewForm
          campaignId={campaign.id}
          mode={isDocsRequest ? "documentation" : "appeal"}
          onCancel={isDocsRequest ? undefined : () => setComposerOpen(false)}
          onSubmitted={() => setComposerOpen(false)}
        />
      ) : null}

      {decision?.responses ? (
        <CampaignReviewHistory responses={decision.responses} />
      ) : null}
    </section>
  );
}
