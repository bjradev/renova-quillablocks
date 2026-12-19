"use client";

import { CampaignCard } from "@/components/home/campaign-card";
import type { Campaign } from "@/lib/campaigns";

export interface CampaignBentoGridProps {
  campaigns: Campaign[];
  highlightFirst?: boolean;
  onSelectCampaign: (campaign: Campaign) => void;
}

export function CampaignBentoGrid({
  campaigns,
  highlightFirst = true,
  onSelectCampaign,
}: CampaignBentoGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
      {campaigns.map((campaign, index) => (
        <CampaignCard
          key={campaign.id}
          campaign={campaign}
          featured={highlightFirst && index === 0 && campaigns.length > 1}
          onSelect={onSelectCampaign}
        />
      ))}
    </div>
  );
}
