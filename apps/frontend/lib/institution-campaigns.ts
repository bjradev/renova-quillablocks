import { getFundingPercentage } from "@/lib/campaigns";

export interface InstitutionCampaign {
  id: string;
  institutionId: string;
  title: string;
  location: string;
  raisedUsd: number;
  goalUsd: number;
  donorsCount: number;
  daysLeft: number;
}

export const INSTITUTION_CAMPAIGNS: InstitutionCampaign[] = [
  {
    id: "manglar-cienaga",
    institutionId: "inst-manglar-vivo",
    title: "Restauración de manglar en la Ciénaga Grande",
    location: "Ciénaga Grande, Magdalena",
    raisedUsd: 18400,
    goalUsd: 32000,
    donorsCount: 146,
    daysLeft: 24,
  },
  {
    id: "vivero-mangle",
    institutionId: "inst-manglar-vivo",
    title: "Vivero comunitario de mangle rojo",
    location: "Ciénaga Grande, Magdalena",
    raisedUsd: 9200,
    goalUsd: 15000,
    donorsCount: 81,
    daysLeft: 16,
  },
  {
    id: "canos-hidricos",
    institutionId: "inst-manglar-vivo",
    title: "Reapertura de caños hídricos",
    location: "Ciénaga Grande, Magdalena",
    raisedUsd: 6100,
    goalUsd: 18000,
    donorsCount: 54,
    daysLeft: 31,
  },
];

export function getInstitutionCampaigns(institutionId: string) {
  return INSTITUTION_CAMPAIGNS.filter(
    (campaign) => campaign.institutionId === institutionId,
  );
}

export function summarizeInstitutionCampaigns(campaigns: InstitutionCampaign[]) {
  const raisedUsd = campaigns.reduce((sum, campaign) => sum + campaign.raisedUsd, 0);
  const goalUsd = campaigns.reduce((sum, campaign) => sum + campaign.goalUsd, 0);
  const donorsCount = campaigns.reduce(
    (sum, campaign) => sum + campaign.donorsCount,
    0,
  );

  return {
    raisedUsd,
    goalUsd,
    donorsCount,
    campaignCount: campaigns.length,
    progress: getFundingPercentage(raisedUsd, goalUsd),
  };
}
