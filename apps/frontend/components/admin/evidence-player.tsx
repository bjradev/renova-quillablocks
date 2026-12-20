"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { usePollar } from "@pollar/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { PrivateFileButton } from "@/components/admin/private-file-button";
import { Switch } from "@/components/base/switch/switch";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import {
  setEvidenceVisibility,
  type EvidenceReview,
} from "@/lib/admin-api";
import { fetchFilePreview } from "@/lib/campaign-api";
import { cx } from "@/utils/cx";

type EvidenceFile = EvidenceReview["files"][number];

function mediaKind(file: EvidenceFile) {
  const mime = file.mimeType ?? "";
  const name = file.name.toLowerCase();
  if (mime.startsWith("image/") || /\.(jpe?g|png|webp)$/.test(name)) {
    return "image";
  }
  if (mime.startsWith("video/") || /\.(mp4|webm)$/.test(name)) return "video";
  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  return "file";
}

function EvidenceStage({ file }: { file: EvidenceFile }) {
  const { getClient } = usePollar();
  const kind = mediaKind(file);
  const preview = useQuery({
    queryKey: ["file-preview", file.id],
    queryFn: () => fetchFilePreview(getClient(), file.id),
    enabled: kind !== "file",
    staleTime: 50 * 60 * 1000,
  });

  if (kind === "file") {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-body-medium text-text-primary">{file.name}</p>
        <PrivateFileButton file={file} />
      </div>
    );
  }

  if (preview.isPending) {
    return (
      <div aria-busy className="size-full bg-background-secondary-default" />
    );
  }

  if (preview.error || !preview.data) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-body-medium text-text-error-primary" role="alert">
          {preview.error instanceof Error
            ? preview.error.message
            : "No pudimos abrir el archivo."}
        </p>
        <PrivateFileButton file={file} />
      </div>
    );
  }

  if (kind === "video") {
    return (
      <video
        src={preview.data.url}
        controls
        playsInline
        className="size-full object-contain"
      >
        {file.name}
      </video>
    );
  }

  if (kind === "pdf") {
    return (
      <iframe title={file.name} src={preview.data.url} className="size-full" />
    );
  }

  return (
    <img
      src={preview.data.url}
      alt={file.name}
      className="size-full object-contain"
    />
  );
}

function VisibilitySwitch({ file }: { file: EvidenceFile }) {
  const { getClient } = usePollar();
  const refresh = useRefreshCampaigns();
  const { mutate, isPending, error, variables } = useMutation({
    mutationFn: async (isPublic: boolean) => {
      await setEvidenceVisibility(getClient(), file.id, isPublic);
      await refresh();
    },
  });

  return (
    <div className="flex flex-col gap-1">
      <Switch
        size="sm"
        isSelected={isPending ? variables : file.isPublic}
        isDisabled={isPending}
        onChange={(isPublic) => mutate(isPublic)}
      >
        Visible para donantes
      </Switch>
      {error ? (
        <p className="text-caption-1-medium text-text-error-primary" role="alert">
          {error.message}
        </p>
      ) : null}
    </div>
  );
}

/** Muestra cada archivo de la evidencia sin obligar a descargarlo. */
export function EvidencePlayer({ files }: { files: EvidenceFile[] }) {
  const [index, setIndex] = useState(0);
  if (files.length === 0) return null;

  const current = files[Math.min(index, files.length - 1)] ?? files[0];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <div className="relative h-[min(22rem,50vh)] w-full overflow-hidden rounded-2xl border border-border-button-default bg-background-secondary-default">
        <EvidenceStage file={current} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 truncate text-caption-1-medium text-text-secondary">
          {current.name}
        </p>
        <VisibilitySwitch file={current} />
      </div>
      {files.length > 1 ? (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, fileIndex) => (
            <li key={file.id}>
              <button
                type="button"
                aria-current={fileIndex === index ? "true" : undefined}
                onClick={() => setIndex(fileIndex)}
                className={cx(
                  "max-w-48 truncate rounded-lg px-2.5 py-1.5 text-caption-1-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  fileIndex === index
                    ? "bg-accent-600 text-white"
                    : "bg-background-secondary-default text-text-primary",
                )}
              >
                {file.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="text-caption-1-regular text-text-secondary">
        No hagas visible un archivo con niños o datos personales.
      </p>
    </div>
  );
}
