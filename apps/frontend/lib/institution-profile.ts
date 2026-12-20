import { getPublic } from "@/lib/api";
import { toCampaign, type StoredCampaign } from "@/lib/campaign-api";
import type { Campaign, CampaignInstitution } from "@/lib/campaigns";

/** Lo que cualquiera puede ver de una organización. */
export interface InstitutionProfile {
  id: string;
  slug: string;
  name: string;
  avatarColor: CampaignInstitution["avatarColor"];
  website: string | null;
  instagram: string | null;
  createdAt: string;
  sealIssuedAt: string | null;
  sealRevokedAt: string | null;
  suspendedAt: string | null;
  financePassed: boolean;
  trainingCompleted: boolean;
  identityVerified: boolean;
  donorsCount: number;
  /** Lo que la propia Renova ha aportado a sus campañas. */
  renovaCop: number;
  campaigns: Campaign[];
}

/** Donación hecha por el equipo a nombre de Renova. */
export interface RenovaDonation {
  id: string;
  amountCop: number;
  amountUsdc: number;
  confirmedAt: string;
  txHash: string;
  campaignId: string;
  campaignTitle: string;
  institutionName: string;
  institutionSlug: string;
}

export type Stored<T extends { campaigns: Campaign[] }> = Omit<T, "campaigns"> & {
  campaigns: StoredCampaign[];
};

export async function fetchInstitutionProfile(
  slug: string,
): Promise<InstitutionProfile> {
  const profile = await getPublic<Stored<InstitutionProfile>>(
    `/institutions/${encodeURIComponent(slug)}`,
  );
  return { ...profile, campaigns: profile.campaigns.map(toCampaign) };
}

export function fetchRenovaDonations() {
  return getPublic<RenovaDonation[]>("/renova/donations");
}

/** Pagos que se pueden comprobar: entregables pagados y cuántos muestran su evidencia. */
export function summarizeDeliverables(campaigns: Campaign[]) {
  const milestones = campaigns.flatMap((campaign) =>
    campaign.paymentMilestones.map((milestone) => ({
      paid: milestone.status === "released",
      amountCop: milestone.amountCop,
      proven: campaign.evidence.some(
        (file) => file.milestoneId === milestone.id,
      ),
    })),
  );
  const paid = milestones.filter((milestone) => milestone.paid);
  return {
    total: milestones.length,
    paid: paid.length,
    proven: paid.filter((milestone) => milestone.proven).length,
    releasedCop: paid.reduce((sum, milestone) => sum + milestone.amountCop, 0),
  };
}
