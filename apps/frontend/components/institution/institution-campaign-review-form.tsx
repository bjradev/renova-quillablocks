"use client";

import { useState } from "react";
import {
  RiDeleteBinLine,
  RiFileTextLine,
  RiSendPlaneLine,
} from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Textarea } from "@/components/base/textarea/textarea";
import { InstitutionCampaignFileUpload } from "@/components/institution/institution-campaign-file-upload";
import {
  submitCampaignAppeal,
  submitCampaignDocumentationResponse,
} from "@/lib/campaign-store";
import {
  formatActivityDate,
  type CampaignReviewResponse,
} from "@/lib/campaigns";
import { waitForPaint } from "@/lib/wait-for-paint";

interface QueuedFile {
  id: string;
  name: string;
  size: number;
}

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
  const [message, setMessage] = useState("");
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDocs = mode === "documentation";

  function addFile(file: File) {
    setQueuedFiles((prev) => [
      ...prev,
      {
        id: `${file.name}-${Date.now()}-${prev.length}`,
        name: file.name,
        size: file.size,
      },
    ]);
    setError(null);
  }

  function removeFile(id: string) {
    setQueuedFiles((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSubmit() {
    if (pending) return;
    setPending(true);
    try {
      await waitForPaint();
      if (isDocs) {
        submitCampaignDocumentationResponse(campaignId, {
          message,
          files: queuedFiles,
        });
      } else {
        submitCampaignAppeal(campaignId, {
          message,
          files: queuedFiles,
        });
      }
      setMessage("");
      setQueuedFiles([]);
      setError(null);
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
    <div className="flex flex-col gap-4 border-t border-separator-border pt-4">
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
        maxLength={600}
        showCount
        value={message}
        onChange={(next) => {
          setMessage(next);
          if (error) setError(null);
        }}
      />

      <div className="flex flex-col gap-2">
        <p className="text-body-medium text-text-primary">
          {isDocs
            ? "Adjuntar documentación faltante"
            : "Adjuntar soportes de respaldo (opcional)"}
        </p>
        <InstitutionCampaignFileUpload
          onUploadComplete={addFile}
          dropLabel="Arrastra los archivos o"
          selectLabel="elígelos aquí"
        />
        {queuedFiles.length > 0 ? (
          <ul className="flex flex-col gap-1.5 pt-1">
            {queuedFiles.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-button-default bg-background-secondary-default px-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-body-2-medium text-text-primary">
                  <RiFileTextLine
                    className="size-4 shrink-0 text-foreground-icon-secondary"
                    aria-hidden
                  />
                  <span className="truncate">{file.name}</span>
                  <span className="shrink-0 text-caption-1-medium text-text-tertiary">
                    {formatFileSize(file.size)}
                  </span>
                </span>
                <Button
                  variant="secondary"
                  size="xs"
                  iconOnly
                  leadingIcon={RiDeleteBinLine}
                  aria-label={`Quitar ${file.name}`}
                  onClick={() => removeFile(file.id)}
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {error ? (
        <p className="text-body-regular text-text-error-primary" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2">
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
