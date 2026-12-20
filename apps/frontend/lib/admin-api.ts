import type { PollarClient } from "@pollar/core";
import { getFromApi, postToApi, putToApi } from "@/lib/api";
import { toCampaign, type PreparedTransaction } from "@/lib/campaign-api";
import type { Campaign, CampaignStatus } from "@/lib/campaigns";
import type { InstitutionProfile, Stored } from "@/lib/institution-profile";
import type { KycStatus } from "@/lib/session";

export type SealApplicationStatus =
  | "submitted"
  | "approved"
  | "changes_requested"
  | "rejected";

export interface SealApplication {
  id: string;
  institutionId: string;
  submittedAt: string;
  status: SealApplicationStatus;
  reviewedAt: string | null;
  reviewNotes: string | null;
  institution: {
    name: string;
    contactEmail: string;
    phoneCountry: string;
    phoneNumber: string;
    instagram: string | null;
    website: string | null;
  };
  responsible: {
    name: string;
    documentType: string;
    documentNumber: string;
    address: string;
    location: string;
    kycStatus: KycStatus;
  } | null;
  financePassed: boolean;
  trainingCompleted: boolean;
  previousNotes: string | null;
}

export interface SealHistoryFile {
  id: string;
  name: string;
  size: number;
}

export interface SealHistoryEvent {
  id: string;
  occurredAt: string;
  action: string;
  actorEmail: string | null;
  subject: string | null;
  detail: string | null;
  txHash: string | null;
  contractId: string | null;
  files: SealHistoryFile[];
}

export interface SealHistoryPage {
  items: SealHistoryEvent[];
  total: number;
  limit: number;
  offset: number;
}

/** Un entregable con evidencia: espera a Renova o ya se pagó. */
export interface EvidenceReview {
  id: string;
  milestoneTitle: string;
  position: number;
  milestonesCount: number;
  amountCop: number;
  amountUsdc: number;
  /** `approved`: la evidencia ya está aprobada en la red y falta el pago. */
  status: "in_review" | "approved" | "released" | "changes_requested";
  message: string;
  reviewNotes: string | null;
  submittedAt: string;
  campaignTitle: string;
  institutionName: string;
  contractId: string;
  evidenceTxHash: string | null;
  approveTxHash: string | null;
  releaseTxHash: string | null;
  releasedAt: string | null;
  files: {
    id: string;
    name: string;
    size: number;
    isPublic: boolean;
    mimeType: string | null;
  }[];
}

export type InstitutionStatus =
  | "pending"
  | "in_review"
  | "changes_requested"
  | "rejected"
  | "approved"
  | "revoked";

export interface AdminInstitution {
  id: string;
  name: string;
  contactEmail: string;
  createdAt: string;
  status: InstitutionStatus;
  suspended: boolean;
  financePassed: boolean;
  trainingCompleted: boolean;
  /** Campañas que llegaron a publicarse. */
  campaigns: number;
  raisedCop: number;
}

/** El perfil público más lo que solo ve el equipo. */
export interface AdminInstitutionProfile extends InstitutionProfile {
  status: InstitutionStatus;
  contactEmail: string;
  phoneNumber: string;
  suspensionReason: string | null;
  sealRevocationReason: string | null;
  responsible: SealApplication["responsible"];
}

export interface AdminCampaign {
  id: string;
  title: string;
  institutionName: string;
  status: CampaignStatus;
  goalCop: number;
  raisedCop: number;
  releasedCop: number;
  donors: number;
  contractId: string | null;
  milestones: number;
  paidMilestones: number;
}

export interface AdminDonation {
  id: string;
  campaignTitle: string;
  amountCop: number;
  amountUsdc: number;
  confirmedAt: string;
  txHash: string;
  fromRenova: boolean;
  donorEmail: string | null;
  donorAddress: string;
  certificateNumber: number | null;
}

export interface AdminActivity {
  id: number;
  action: string;
  createdAt: string;
  actorEmail: string | null;
  subject: string | null;
}

export interface AdminOverview {
  totals: {
    raisedCop: number;
    releasedCop: number;
    donors: number;
    donations: number;
    payments: number;
  };
  institutions: AdminInstitution[];
  campaigns: AdminCampaign[];
  donations: AdminDonation[];
  activity: AdminActivity[];
}

export async function fetchAdminInstitution(
  client: PollarClient,
  id: string,
): Promise<AdminInstitutionProfile> {
  const profile = await getFromApi<Stored<AdminInstitutionProfile>>(
    client,
    `/admin/institutions/${id}`,
  );
  return { ...profile, campaigns: profile.campaigns.map(toCampaign) };
}

export function setInstitutionSeal(
  client: PollarClient,
  id: string,
  state: { active: true } | { active: false; reason: string },
) {
  return putToApi<null>(client, `/admin/institutions/${id}/seal`, state);
}

export function setInstitutionSuspension(
  client: PollarClient,
  id: string,
  state: { suspended: false } | { suspended: true; reason: string },
) {
  return putToApi<null>(client, `/admin/institutions/${id}/suspension`, state);
}

export function fetchAdminOverview(client: PollarClient) {
  return getFromApi<AdminOverview>(client, "/admin/overview");
}

export function fetchSealApplications(client: PollarClient) {
  return getFromApi<SealApplication[]>(client, "/admin/seals");
}

export function fetchSealHistory(
  client: PollarClient,
  id: string,
  page: number,
  pageSize = 8,
) {
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  return getFromApi<SealHistoryPage>(
    client,
    `/admin/seals/${id}/history?${query}`,
  );
}

export function isSealPending(item: SealApplication) {
  return item.status === "submitted";
}

/** La solicitud en revisión, o la más reciente de esa organización. */
export function sealApplicationForInstitution(
  applications: SealApplication[],
  institutionId: string,
) {
  const matches = applications.filter(
    (item) => item.institutionId === institutionId,
  );
  return (
    matches.find(isSealPending) ??
    [...matches].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0] ??
    null
  );
}

export function isCampaignPendingReview(campaign: Campaign) {
  return (
    campaign.status === "in_review" ||
    (campaign.status === "active" && !campaign.escrow)
  );
}

export function isEvidencePending(item: EvidenceReview) {
  return item.status === "in_review" || item.status === "approved";
}

export function reviewSeal(
  client: PollarClient,
  id: string,
  review:
    | { decision: "approved" }
    | { decision: "changes_requested"; notes: string },
) {
  return postToApi<null>(client, `/admin/seals/${id}/review`, review);
}

export function reviewCampaign(
  client: PollarClient,
  id: string,
  review: {
    decision: "changes_requested" | "rejected";
    reason: string;
    details: string;
  },
) {
  return postToApi<null>(client, `/admin/campaigns/${id}/review`, review);
}

export function fetchEvidence(client: PollarClient) {
  return getFromApi<EvidenceReview[]>(client, "/admin/evidence");
}

export function setEvidenceVisibility(
  client: PollarClient,
  fileId: string,
  isPublic: boolean,
) {
  return putToApi<null>(client, `/admin/evidence/files/${fileId}/visibility`, {
    isPublic,
  });
}

export function requestEvidenceChanges(
  client: PollarClient,
  id: string,
  notes: string,
) {
  return postToApi<null>(client, `/admin/evidence/${id}/changes`, { notes });
}

/** Prepara la firma que sigue: aprobar la evidencia o liberar el pago. */
export function prepareMilestonePayment(client: PollarClient, id: string) {
  return postToApi<PreparedTransaction>(
    client,
    `/admin/evidence/${id}/payment`,
  );
}
