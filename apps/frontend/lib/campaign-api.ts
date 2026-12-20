import type { PollarClient } from "@pollar/core";
import {
  API_URL,
  deleteFromApi,
  getFromApi,
  getPublic,
  postToApi,
  putToApi,
} from "@/lib/api";
import {
  DEFAULT_CAMPAIGN_IMAGE,
  type Campaign,
  type CampaignDraft,
  type CampaignEvidence,
  type CampaignWizardStepId,
} from "@/lib/campaigns";
import { getInitials } from "@/lib/session";

/** Transacción lista para que la firme la wallet de la persona. */
export interface PreparedTransaction {
  transactionId: string;
  unsignedXdr: string;
}

export interface StoredFile {
  id: string;
  name: string;
  size: number;
}

export interface PlatformStats {
  raisedCop: number;
  donorsCount: number;
  sealedInstitutions: number;
}

export interface UserDonation {
  id: string;
  amountCop: number;
  amountUsdc: number;
  status: "pending" | "confirmed" | "failed";
  txHash: string | null;
  createdAt: string;
  confirmedAt: string | null;
  /** Datos del titular: solo los recibe quien donó. */
  certificate: {
    number: number;
    issuedAt: string;
    holderName: string;
    holderDocumentType: string;
    holderDocumentNumber: string;
  } | null;
  campaign: Campaign;
}

/** Lo que guarda la base. El resto se arma aquí para mostrarlo. */
export type StoredCampaign = Omit<
  Campaign,
  "institution" | "imageUrl" | "imageAlt" | "evidence"
> & {
  imageUrl: string | null;
  imageAlt: string | null;
  institution: Omit<Campaign["institution"], "initials">;
  evidence: (CampaignEvidence & {
    mimeType: string | null;
    isPublic: boolean;
  })[];
};

export function toCampaign(stored: StoredCampaign): Campaign {
  const title = stored.title || "Campaña sin título";
  return {
    ...stored,
    title,
    imageUrl: stored.imageUrl ?? DEFAULT_CAMPAIGN_IMAGE,
    imageAlt: stored.imageAlt ?? title,
    reviewDecision: stored.reviewDecision ?? undefined,
    institution: {
      ...stored.institution,
      initials: getInitials(stored.institution.name),
    },
    evidence: stored.evidence.map((item) => ({
      ...item,
      previewUrl:
        item.isPublic &&
        (item.mimeType?.startsWith("image/") ||
          item.mimeType?.startsWith("video/"))
          ? `${API_URL}/files/evidence/${item.id}`
          : undefined,
    })),
  };
}

export async function fetchPublicCampaigns() {
  return (await getPublic<StoredCampaign[]>("/campaigns")).map(toCampaign);
}

export function fetchPlatformStats() {
  return getPublic<PlatformStats>("/stats");
}

export async function fetchInstitutionCampaigns(client: PollarClient) {
  const campaigns = await getFromApi<StoredCampaign[]>(
    client,
    "/institution/campaigns",
  );
  return campaigns.map(toCampaign);
}

export async function fetchMyDonations(
  client: PollarClient,
): Promise<UserDonation[]> {
  const donations = await getFromApi<
    (Omit<UserDonation, "campaign"> & { campaign: StoredCampaign })[]
  >(client, "/donations");
  return donations.map((donation) => ({
    ...donation,
    campaign: toCampaign(donation.campaign),
  }));
}

export async function saveCampaignDraft(
  client: PollarClient,
  draft: CampaignDraft,
  wizardStep: CampaignWizardStepId,
  campaignId?: string,
): Promise<string> {
  const { supportingDocuments, ...fields } = draft;
  const body = {
    ...fields,
    wizardStep,
    documentIds: supportingDocuments.map((document) => document.id),
  };
  const { id } = campaignId
    ? await putToApi<{ id: string }>(
        client,
        `/institution/campaigns/${campaignId}`,
        body,
      )
    : await postToApi<{ id: string }>(client, "/institution/campaigns", body);
  return id;
}

export function deleteCampaignDraft(client: PollarClient, id: string) {
  return deleteFromApi(client, `/institution/campaigns/${id}`);
}

export function submitCampaign(client: PollarClient, id: string) {
  return postToApi<null>(client, `/institution/campaigns/${id}/submit`);
}

export function respondCampaignReview(
  client: PollarClient,
  id: string,
  response: { message: string; fileIds: string[] },
) {
  return postToApi<null>(
    client,
    `/institution/campaigns/${id}/review-responses`,
    response,
  );
}

export function finishCampaign(client: PollarClient, id: string) {
  return postToApi<null>(client, `/institution/campaigns/${id}/finish`);
}

export async function fetchReviewCampaigns(client: PollarClient) {
  const campaigns = await getFromApi<StoredCampaign[]>(
    client,
    "/admin/campaigns",
  );
  return campaigns.map(toCampaign);
}

/** Aprobar crea el fondo protegido: lo firma la wallet de quien aprueba. */
export function approveCampaign(client: PollarClient, id: string) {
  return postToApi<PreparedTransaction>(
    client,
    `/admin/campaigns/${id}/approve`,
  );
}

export function submitMilestoneEvidence(
  client: PollarClient,
  campaignId: string,
  milestoneId: string,
  evidence: { message: string; fileIds: string[] },
) {
  return postToApi<null>(
    client,
    `/institution/campaigns/${campaignId}/milestones/${milestoneId}/evidence`,
    evidence,
  );
}

export function prepareEvidenceProof(
  client: PollarClient,
  campaignId: string,
  milestoneId: string,
) {
  return postToApi<PreparedTransaction>(
    client,
    `/institution/campaigns/${campaignId}/milestones/${milestoneId}/evidence-proof`,
  );
}

export function prepareDonation(
  client: PollarClient,
  campaignId: string,
  amountCop: number,
  asRenova = false,
) {
  return postToApi<PreparedTransaction>(
    client,
    `${asRenova ? "/admin" : ""}/campaigns/${campaignId}/donations`,
    { amountCop },
  );
}

export function issueDonationCertificate(
  client: PollarClient,
  donationId: string,
  holder: { holderName: string; documentType: string; documentNumber: string },
) {
  return postToApi<null>(client, `/donations/${donationId}/certificate`, holder);
}

export type TransactionStatus = "pending" | "confirmed" | "failed";

export function confirmTransaction(
  client: PollarClient,
  id: string,
  hash?: string,
) {
  return postToApi<{ status: TransactionStatus }>(
    client,
    `/transactions/${id}/confirm`,
    { hash },
  );
}

export function cancelTransaction(client: PollarClient, id: string) {
  return postToApi<{ status: TransactionStatus }>(
    client,
    `/transactions/${id}/cancel`,
  );
}

function toFormData(file: Blob, name: string) {
  const form = new FormData();
  form.append("file", file, name);
  return form;
}

export function uploadDocument(client: PollarClient, file: File) {
  return postToApi<StoredFile>(
    client,
    "/files/documents",
    toFormData(file, file.name),
  );
}

export async function uploadCover(client: PollarClient, image: Blob) {
  const { url } = await postToApi<{ url: string }>(
    client,
    "/files/covers",
    toFormData(image, "portada.jpg"),
  );
  return url;
}

export async function openStoredFile(client: PollarClient, id: string) {
  const { url } = await getFromApi<{ url: string }>(
    client,
    `/files/${id}/link`,
  );
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener";
  link.click();
}

/** Enlace temporal para ver el archivo sin descargarlo. */
export function fetchFilePreview(client: PollarClient, id: string) {
  return getFromApi<{ url: string; mimeType: string | null; name: string }>(
    client,
    `/files/${id}/preview`,
  );
}
