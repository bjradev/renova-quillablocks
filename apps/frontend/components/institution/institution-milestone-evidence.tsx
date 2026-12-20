"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { RiLockLine } from "@remixicon/react";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { Label } from "@/components/base/input/label";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Textarea } from "@/components/base/textarea/textarea";
import { InstitutionDocumentUpload } from "@/components/institution/institution-document-upload";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import { useChainTransaction } from "@/hooks/use-chain-transaction";
import {
  prepareEvidenceProof,
  submitMilestoneEvidence,
  type StoredFile,
} from "@/lib/campaign-api";
import type { Campaign, CampaignPaymentMilestone } from "@/lib/campaigns";

/**
 * Evidencia de un hito. Los archivos quedan privados en Renova y en el contrato
 * solo se registra su huella.
 */
export function InstitutionMilestoneEvidence({
  campaign,
  milestone,
}: {
  campaign: Campaign;
  milestone: CampaignPaymentMilestone;
}) {
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const { run, step } = useChainTransaction();
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const running =
    campaign.status === "active" || campaign.status === "awaiting_evidence";
  const canSend =
    running &&
    milestone.isFunded &&
    (milestone.status === "pending" ||
      milestone.status === "changes_requested");
  const needsProof =
    running && milestone.status === "in_review" && !milestone.evidenceTxHash;
  const pending = saving || step !== null;

  async function registerProof() {
    await run(() =>
      prepareEvidenceProof(getClient(), campaign.id, milestone.id),
    );
    await refreshCampaigns();
  }

  async function handleAction(action: () => Promise<void>) {
    if (pending) return;
    setSaving(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos enviar la evidencia.",
      );
    } finally {
      setSaving(false);
    }
  }

  const send = () =>
    handleAction(async () => {
      await submitMilestoneEvidence(getClient(), campaign.id, milestone.id, {
        message,
        fileIds: files.map((file) => file.id),
      });
      setOpen(false);
      setFiles([]);
      setMessage("");
      // La evidencia ya está guardada: si falla la firma, queda el botón para registrarla.
      try {
        await registerProof();
      } finally {
        await refreshCampaigns();
      }
    });

  return (
    <>
      {milestone.status === "changes_requested" && milestone.reviewNotes ? (
        <p className="text-body-2-regular text-text-primary">
          Renova pidió ajustes: {milestone.reviewNotes}
        </p>
      ) : null}
      {milestone.evidenceTxHash ? (
        <TransactionLink
          hash={milestone.evidenceTxHash}
          label="Evidencia registrada en la red"
        />
      ) : null}
      {milestone.releaseTxHash ? (
        <TransactionLink
          hash={milestone.releaseTxHash}
          label="Ver el pago en la red"
        />
      ) : null}

      {canSend && !open ? (
        <Button
          size="small"
          variant="secondary"
          className="w-fit"
          onClick={() => setOpen(true)}
        >
          {milestone.status === "changes_requested"
            ? "Enviar nueva evidencia"
            : "Subir evidencia"}
        </Button>
      ) : null}

      {canSend && open ? (
        <div className="flex flex-col gap-4 border-t border-dashed border-separator-border pt-4">
          <div className="flex flex-col gap-1.5">
            <Label isRequired>Archivos de soporte</Label>
            <InstitutionDocumentUpload
              allowVideo
              files={files}
              onAdd={(file) => setFiles((current) => [...current, file])}
              onRemove={(id) =>
                setFiles((current) => current.filter((item) => item.id !== id))
              }
            />
          </div>
          <Textarea
            label="Qué se hizo en este entregable"
            optional
            placeholder="Ej. Compramos los trajes e hicimos 4 ensayos."
            rows={3}
            autoResize
            maxRows={6}
            maxLength={600}
            showCount
            value={message}
            onChange={setMessage}
          />
          <p className="flex items-start gap-2 text-caption-1-regular text-text-secondary">
            <RiLockLine
              className="mt-0.5 size-3.5 shrink-0 text-foreground-icon-secondary"
              aria-hidden
            />
            <span>
              Los archivos son privados. Si aparecen niños o datos personales,
              Renova no los publica.
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              size="small"
              variant="secondary"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              size="small"
              disabled={files.length === 0}
              leadingIcon={pending ? ButtonSpinner : undefined}
              aria-busy={pending || undefined}
              onClick={() => void send()}
            >
              {pending ? "Enviando evidencia" : "Enviar a revisión"}
            </Button>
          </div>
        </div>
      ) : null}

      {needsProof ? (
        <div className="flex flex-col gap-2">
          <p className="text-caption-1-medium text-text-secondary">
            Falta registrar la evidencia en la red. Renova lo necesita para
            aprobar el pago.
          </p>
          <Button
            size="small"
            className="w-fit"
            leadingIcon={pending ? ButtonSpinner : undefined}
            aria-busy={pending || undefined}
            onClick={() => void handleAction(registerProof)}
          >
            {pending ? "Registrando evidencia" : "Registrar evidencia"}
          </Button>
        </div>
      ) : null}

      {error ? <FormAlert message={error} /> : null}
    </>
  );
}
