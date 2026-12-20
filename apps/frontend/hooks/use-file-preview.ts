"use client";

import { usePollar } from "@pollar/react";
import { useQuery } from "@tanstack/react-query";
import { fetchFilePreview } from "@/lib/campaign-api";

/** Enlace temporal para mostrar un archivo privado. Dura una hora. */
export function useFilePreview(fileId: string, enabled = true) {
  const { getClient } = usePollar();
  return useQuery({
    queryKey: ["file-preview", fileId],
    queryFn: () => fetchFilePreview(getClient(), fileId),
    enabled,
    staleTime: 50 * 60 * 1000,
  });
}
