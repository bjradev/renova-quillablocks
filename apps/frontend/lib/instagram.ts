import type { PollarClient } from "@pollar/core";
import { getFromApi, postToApi } from "@/lib/api";
import {
  formatCurrencyCop,
  getInstitutionHref,
  type Campaign,
  type CampaignEvidence,
} from "@/lib/campaigns";

/** Instagram acepta de 1 a 10 fotos por publicación. */
export const INSTAGRAM_MAX_PHOTOS = 10;
export const INSTAGRAM_MAX_CAPTION = 2200;

export interface InstagramStatus {
  connected: boolean;
  username: string | null;
  /** Hoy todas las organizaciones publican en la misma cuenta de prueba. */
  demo: boolean;
  message?: string;
}

export type SocialPostStatus = "publishing" | "published" | "failed";

export interface SocialPost {
  id: string;
  status: SocialPostStatus;
  caption: string;
  fileIds: string[];
  permalink: string | null;
  error: string | null;
  createdAt: string;
  publishedAt: string | null;
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Solo fotos: los videos y documentos de la evidencia no se publican. */
export function isInstagramPhoto(file: CampaignEvidence) {
  return IMAGE_TYPES.includes(file.mimeType ?? "");
}

/**
 * Texto inicial, cálido y corto. Habla de la campaña, nunca de personas: la
 * organización lo revisa antes de publicar.
 */
export function buildInstagramCaption(campaign: Campaign, origin: string) {
  const paid = campaign.paymentMilestones.filter(
    (milestone) => milestone.status === "released",
  );
  const done = campaign.status === "completed";
  const lines = [
    done ? `¡Lo logramos! ${campaign.title} 🌱` : `${campaign.title} 🌱`,
    "",
    campaign.summary,
    "",
    paid.length > 0
      ? `Ya cumplimos ${paid.length} de ${campaign.paymentMilestones.length} entregables: ${paid.map((milestone) => milestone.title).join(", ")}.`
      : `Así avanzamos en ${campaign.location}.`,
    campaign.donorsCount > 0
      ? `Gracias a ${campaign.donorsCount === 1 ? "la persona que donó" : `las ${campaign.donorsCount} personas que donaron`} ${formatCurrencyCop(campaign.raisedCop)}. Cada peso quedó protegido y se entregó solo cuando mostramos lo hecho.`
      : "Cada peso queda protegido y se entrega solo cuando mostramos lo hecho.",
    "",
    `Mira cuánto entró y en qué se usó: ${origin}${getInstitutionHref(campaign.institution)}`,
    "",
    "#Renova #ReciclandoSonrisas #DonacionesTransparentes #Atlántico",
  ];
  return lines.join("\n").slice(0, INSTAGRAM_MAX_CAPTION);
}

export function fetchInstagramStatus(client: PollarClient) {
  return getFromApi<InstagramStatus>(client, "/social/instagram/health");
}

export function fetchSocialPosts(client: PollarClient, campaignId: string) {
  return getFromApi<SocialPost[]>(
    client,
    `/institution/campaigns/${campaignId}/social-posts`,
  );
}

export function publishToInstagram(
  client: PollarClient,
  campaignId: string,
  post: { fileIds: string[]; caption: string; consent: boolean },
) {
  return postToApi<{ id: string; status: SocialPostStatus }>(
    client,
    `/institution/campaigns/${campaignId}/social-posts`,
    post,
  );
}
