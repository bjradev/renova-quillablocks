"use client";

import { useState } from "react";
import { CampaignsCatalog } from "@/components/campaigns/campaigns-catalog";
import { CampaignDetailModal } from "@/components/home/campaign-detail-modal";
import { CampaignsPageLoading } from "@/components/loading/campaigns-page-loading";
import type { Campaign } from "@/lib/campaigns";

export function CampaignsPageClient() {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  return (
    <>
      <CampaignsPageLoading>
        <CampaignsCatalog onSelectCampaign={setSelectedCampaign} />
      </CampaignsPageLoading>
      <CampaignDetailModal
        campaign={selectedCampaign}
        onClose={() => setSelectedCampaign(null)}
      />
    </>
  );
}
