"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { RiFileTextLine, RiSendPlaneLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { FormAlert } from "@/components/base/form/form-alert";
import { Label } from "@/components/base/input/label";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Textarea } from "@/components/base/textarea/textarea";
import { InstitutionDocumentUpload } from "@/components/institution/institution-document-upload";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import { respondCampaignReview, type StoredFile } from "@/lib/campaign-api";
import {
  formatActivityDate,
  type CampaignReviewResponse,
} from "@/lib/campaigns";

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return formatActivityDate(iso);
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function CampaignReviewHistory({
  responses,
}: {
  responses: CampaignReviewResponse[];
}) {
  if (responses.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 border-t border-separator-border pt-3">
      <p className="text-caption-1-semibold text-text-secondary">
        Respuestas enviadas por tu organización
      </p>
      <ul className="flex flex-col gap-2">
        {responses.map((response) => (
          <li
            key={response.id}
            className="flex flex-col gap-1.5 rounded-xl bg-background-secondary-default p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Chip
                variant="caption"
                color={response.kind === "appeal" ? "purple" : "blue"}
              >
                {response.kind === "appeal"
                  ? "Apelación enviada"
                  : "Documentación enviada"}
              </Chip>
              <span className="text-caption-1-medium text-text-tertiary">
                {formatTimestamp(response.submittedAt)}
              </span>
            </div>
            <p className="text-body-regular text-text-primary">
              {response.message}
            </p>
            {response.documents.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5 pt-0.5">
                {response.documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-button-default bg-background-primary-default px-2 py-1 text-caption-1-medium text-text-secondary"
                  >
                    <RiFileTextLine className="size-3.5 shrink-0" aria-hidden />
                    <span className="max-w-48 truncate">{doc.name}</span>
                    <span className="text-text-tertiary">
                      {formatFileSize(doc.size)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InstitutionCampaignReviewForm({
  campaignId,
  mode,
  onCancel,
  onSubmitted,
}: {
  campaignId: string;
  mode: "appeal" | "documentation";
  onCancel?: () => void;
  onSubmitted?: () => void;
}) {
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDocs = mode === "documentation";

  async function handleSubmit() {
    if (pending) return;
    if (!message.trim() && (!isDocs || files.length === 0)) {
      setError(
        isDocs
          ? "Adjunta al menos un documento o escribe una respuesta."
          : "Escribe los argumentos de tu apelación antes de enviarla.",
      );
      return;
    }
    setPending(true);
    try {
      await respondCampaignReview(getClient(), campaignId, {
        message: message.trim() || "Se adjunta la documentación solicitada.",
        fileIds: files.map((file) => file.id),
      });
      await refreshCampaigns();
      onSubmitted?.();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo enviar la respuesta.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 border-t border-dashed border-separator-border pt-5">
      <Textarea
        label={
          isDocs
            ? "Respuesta para el equipo revisor"
            : "Argumentos de tu apelación"
        }
        placeholder={
          isDocs
            ? "Explica los documentos que estás adjuntando o responde las observaciones..."
            : "Describe por qué debería reconsiderarse esta decisión y qué respaldos aportan..."
        }
        rows={3}
        autoResize
        maxRows={8}
        maxLength={600}
        showCount
        value={message}
        onChange={(next) => {
          setMessage(next);
          if (error) setError(null);
        }}
      />

      <div className="flex flex-col gap-2">
        <Label optional={!isDocs}>
          {isDocs
            ? "Adjuntar documentación faltante"
            : "Adjuntar soportes de respaldo"}
        </Label>
        <InstitutionDocumentUpload
          files={files}
          onAdd={(file) => {
            setFiles((current) => [...current, file]);
            setError(null);
          }}
          onRemove={(id) =>
            setFiles((current) => current.filter((item) => item.id !== id))
          }
        />
      </div>

      {error ? <FormAlert message={error} /> : null}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel ? (
          <Button variant="secondary" disabled={pending} onClick={onCancel}>
            Cancelar
          </Button>
        ) : null}
        <Button
          leadingIcon={pending ? ButtonSpinner : RiSendPlaneLine}
          aria-busy={pending || undefined}
          onClick={() => void handleSubmit()}
        >
          {isDocs
            ? pending
              ? "Enviando respuesta"
              : "Enviar documentación a revisión"
            : pending
              ? "Enviando apelación"
              : "Enviar apelación"}
        </Button>
      </div>
    </div>
  );
}
