"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { InstitutionFileCard } from "@/components/institution/institution-file-card";
import { openStoredFile } from "@/lib/campaign-api";

/** Descarga un archivo privado con un enlace que dura un minuto. */
export function PrivateFileButton({
  file,
}: {
  file: { id: string; name: string; size: number };
}) {
  const { getClient } = usePollar();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await openStoredFile(getClient(), file.id);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No pudimos abrir el archivo.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <InstitutionFileCard
        fileName={file.name}
        meta={formatFileSize(file.size)}
        onDownload={() => void open()}
      />
      {error ? (
        <p className="text-caption-1-medium text-text-error-primary" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
