"use client";

import { useMemo, useState } from "react";
import { usePollar } from "@pollar/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { openStoredFile } from "@/lib/campaign-api";
import type { Campaign } from "@/lib/campaigns";
import {
  buildInstagramCaption,
  fetchInstagramStatus,
  fetchSocialPosts,
  INSTAGRAM_MAX_PHOTOS,
  isInstagramPhoto,
  publishToInstagram,
} from "@/lib/instagram";

const POLL_MS = 3_000;

/** Publicaciones de Instagram de una campaña, de la más reciente a la más antigua. */
export function useSocialPosts(campaignId: string) {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  return useQuery({
    queryKey: ["social-posts", campaignId],
    queryFn: () => fetchSocialPosts(getClient(), campaignId),
    enabled: Boolean(user),
    // Mientras Instagram procesa las fotos, se pregunta cada pocos segundos.
    refetchInterval: (query) =>
      query.state.data?.some((post) => post.status === "publishing")
        ? POLL_MS
        : false,
  });
}

/**
 * Todo lo que pasa en la pantalla de publicar: qué fotos van, el texto, el permiso
 * y el estado de la publicación en Instagram.
 */
export function useInstagramPost(campaign: Campaign) {
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  const queryClient = useQueryClient();
  const photos = useMemo(
    () => campaign.evidence.filter(isInstagramPhoto),
    [campaign.evidence],
  );
  const [selected, setSelected] = useState<string[]>(() =>
    photos.slice(0, 1).map((photo) => photo.id),
  );
  const [caption, setCaption] = useState(() =>
    buildInstagramCaption(
      campaign,
      typeof window === "undefined" ? "" : window.location.origin,
    ),
  );
  const [consent, setConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [again, setAgain] = useState(false);

  const account = useQuery({
    queryKey: ["instagram-status", user?.id],
    queryFn: () => fetchInstagramStatus(getClient()),
    enabled: Boolean(user),
    staleTime: 60_000,
  });
  const postsKey = ["social-posts", campaign.id];
  const posts = useSocialPosts(campaign.id);
  const publish = useMutation({
    mutationFn: () =>
      publishToInstagram(getClient(), campaign.id, {
        fileIds: selected,
        caption,
        consent,
      }),
    onSuccess: () => setAgain(false),
    onSettled: () => queryClient.invalidateQueries({ queryKey: postsKey }),
  });

  const latest = posts.data?.[0] ?? null;
  const publishing = publish.isPending || latest?.status === "publishing";
  const published = latest?.status === "published" && !publishing && !again;
  const ready =
    Boolean(account.data?.connected) &&
    selected.length > 0 &&
    caption.trim().length > 0 &&
    consent &&
    !publishing &&
    !published;

  function togglePhoto(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < INSTAGRAM_MAX_PHOTOS
          ? [...current, id]
          : current,
    );
  }

  /** Plan B: la organización publica por su cuenta con el mismo texto. */
  async function copyCaption() {
    await navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2_000);
  }

  async function downloadPhotos() {
    setDownloadError(null);
    try {
      for (const id of selected) await openStoredFile(getClient(), id);
    } catch (cause) {
      setDownloadError(
        cause instanceof Error
          ? cause.message
          : "No pudimos descargar las fotos.",
      );
    }
  }

  return {
    photos,
    selected,
    togglePhoto,
    caption,
    setCaption,
    consent,
    setConsent,
    account,
    posts,
    latest,
    publishing,
    published,
    ready,
    publish: () => {
      if (ready) publish.mutate();
    },
    publishAgain: () => setAgain(true),
    publishError: publish.error?.message ?? null,
    copied,
    copyCaption,
    downloadPhotos,
    downloadError,
  };
}
