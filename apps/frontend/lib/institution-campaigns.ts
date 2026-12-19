import { getFundingPercentage, type Campaign } from "@/lib/campaigns";
import { listInstitutionCampaigns } from "@/lib/campaign-store";

export function getInstitutionCampaigns(institutionId: string) {
  return listInstitutionCampaigns(institutionId);
}

export function summarizeInstitutionCampaigns(campaigns: Campaign[]) {
  const raisedCop = campaigns.reduce((sum, campaign) => sum + campaign.raisedCop, 0);
  const goalCop = campaigns.reduce((sum, campaign) => sum + campaign.goalCop, 0);
  const donorsCount = campaigns.reduce(
    (sum, campaign) => sum + campaign.donorsCount,
    0,
  );

  return {
    raisedCop,
    goalCop,
    donorsCount,
    campaignCount: campaigns.length,
    progress: getFundingPercentage(raisedCop, goalCop),
  };
}
