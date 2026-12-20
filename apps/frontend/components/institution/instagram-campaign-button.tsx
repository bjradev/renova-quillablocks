"use client";

import { RiCheckLine, RiInstagramLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useSocialPosts } from "@/hooks/use-instagram-post";
import type { Campaign } from "@/lib/campaigns";
import { isInstagramPhoto } from "@/lib/instagram";

/** CTA de la campaña: publicar, o el estado de lo que ya se subió. */
export function InstagramCampaignButton({ campaign }: { campaign: Campaign }) {
  const posts = useSocialPosts(campaign.id);
  if (!campaign.evidence.some(isInstagramPhoto)) return null;

  const latest = posts.data?.[0];
  const publishing = latest?.status === "publishing";
  const published = latest?.status === "published";

  return (
    <ButtonLink
      href={`/panel/campanas/${campaign.id}/instagram`}
      variant={published ? "secondary" : "primary"}
      size="small"
      leadingIcon={
        publishing ? ButtonSpinner : published ? RiCheckLine : RiInstagramLine
      }
    >
      {publishing
        ? "Publicando en Instagram…"
        : published
          ? "Publicado en Instagram"
          : "Publicar en Instagram"}
    </ButtonLink>
  );
}
