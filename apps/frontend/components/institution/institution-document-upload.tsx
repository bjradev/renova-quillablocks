"use client";

import { useState } from "react";
import { RiDeleteBinLine, RiFileTextLine } from "@remixicon/react";
import { usePollar } from "@pollar/react";
import { Button } from "@/components/base/buttons/button";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { InstitutionCampaignFileUpload } from "@/components/institution/institution-campaign-file-upload";
import { uploadDocument, type StoredFile } from "@/lib/campaign-api";

const DOCUMENT_EXTENSIONS = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "csv",
  "xls",
  "xlsx",
  "doc",
  "docx",
] as const;

/** Sube cada archivo a Renova y muestra los que ya quedaron guardados. */
export function InstitutionDocumentUpload({
  files,
  onAdd,
  onRemove,
  allowVideo = false,
}: {
  files: StoredFile[];
  onAdd: (file: StoredFile) => void;
  onRemove: (id: string) => void;
  /** Las evidencias de un hito pueden incluir un video. */
  allowVideo?: boolean;
}) {
  const { getClient } = usePollar();
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(file.name);
    setError(null);
    try {
      onAdd(await uploadDocument(getClient(), file));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No pudimos subir el archivo.",
      );
    } finally {
      setUploading(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <InstitutionCampaignFileUpload
        allowedExtensions={
          allowVideo ? [...DOCUMENT_EXTENSIONS, "mp4", "webm"] : DOCUMENT_EXTENSIONS
        }
        onUploadComplete={(file) => void handleFile(file)}
      />
      {uploading ? (
        <p className="text-caption-1-medium text-text-secondary" role="status">
          Guardando {uploading}…
        </p>
      ) : null}
      {error ? (
        <p
          className="text-caption-1-medium text-text-error-primary"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {files.length > 0 ? (
        <ul className="divide-y divide-separator-border pt-1">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-secondary-default text-foreground-icon-secondary">
                  <RiFileTextLine className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-body-medium text-text-primary">
                    {file.name}
                  </span>
                  <span className="block text-caption-1-regular text-text-secondary">
                    {formatFileSize(file.size)}
                  </span>
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiDeleteBinLine}
                aria-label={`Quitar ${file.name}`}
                onClick={() => onRemove(file.id)}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
