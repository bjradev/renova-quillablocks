"use client";

/* eslint-disable @next/next/no-img-element */
import { useFilePreview } from "@/hooks/use-file-preview";
import { cx } from "@/utils/cx";

/** Foto privada de la evidencia, mostrada con su enlace temporal. */
export function InstagramPhoto({
  fileId,
  name,
  className,
}: {
  fileId: string;
  name: string;
  className?: string;
}) {
  const preview = useFilePreview(fileId);
  return preview.data ? (
    <img
      src={preview.data.url}
      alt={name}
      className={cx("size-full object-cover", className)}
    />
  ) : (
    <div
      aria-busy={preview.isPending || undefined}
      className={cx("size-full bg-background-tertiary-default", className)}
    />
  );
}
