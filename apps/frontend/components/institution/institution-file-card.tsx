"use client";

import {
  RiDownloadLine,
  RiFileExcel2Line,
  RiFilePdf2Line,
  RiFileTextLine,
  RiImageLine,
} from "@remixicon/react";
import { cx } from "@/utils/cx";

type FileVisualKind = "pdf" | "sheet" | "image" | "document";

const FILE_TILE_STYLES: Record<FileVisualKind, string> = {
  pdf: "bg-status-rose-background text-status-rose-text",
  sheet: "bg-status-lime-background text-status-lime-text",
  image: "bg-status-blue-background text-status-blue-text",
  document: "bg-background-secondary-default text-foreground-icon-secondary",
};

const FILE_ICONS = {
  pdf: RiFilePdf2Line,
  sheet: RiFileExcel2Line,
  image: RiImageLine,
  document: RiFileTextLine,
} as const;

function resolveVisualKind(fileName: string): FileVisualKind {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (ext === "csv" || ext === "xls" || ext === "xlsx") return "sheet";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp") {
    return "image";
  }
  return "document";
}

export interface InstitutionFileCardProps {
  fileName: string;
  meta: string;
  onDownload: () => void;
  className?: string;
}

export function InstitutionFileCard({
  fileName,
  meta,
  onDownload,
  className,
}: InstitutionFileCardProps) {
  const kind = resolveVisualKind(fileName);
  const Icon = FILE_ICONS[kind];

  return (
    <button
      type="button"
      onClick={onDownload}
      aria-label={`Descargar ${fileName}`}
      className={cx(
        "group flex w-full cursor-pointer items-center gap-3 rounded-2xl",
        "border border-border-button-default bg-background-primary-default p-3 text-left",
        "outline-none transition-colors duration-150 ease",
        "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        className,
      )}
    >
      <span
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          FILE_TILE_STYLES[kind],
        )}
      >
        <Icon className="size-5 shrink-0" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 text-body-medium text-text-primary">
          {fileName}
        </span>
        <span className="line-clamp-2 text-caption-1-medium text-text-secondary">
          {meta}
        </span>
      </span>
      <RiDownloadLine
        className="size-4 shrink-0 text-foreground-icon-tertiary transition-colors duration-150 group-hover:text-foreground-icon-primary"
        aria-hidden
      />
    </button>
  );
}
