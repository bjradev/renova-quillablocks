"use client";

import { useState } from "react";
import { CampaignDetailModal } from "@/components/home/campaign-detail-modal";
import { CampaignsSection } from "@/components/home/campaigns-section";
import { HeroBento } from "@/components/home/hero-bento";
import { HomePageLoading } from "@/components/loading/home-page-loading";
import type { Campaign } from "@/lib/campaigns";

export function HomePageClient() {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  return (
    <>
      <HomePageLoading>
        <HeroBento />
        <CampaignsSection onSelectCampaign={setSelectedCampaign} />
      </HomePageLoading>

      <CampaignDetailModal
        campaign={selectedCampaign}
        onClose={() => setSelectedCampaign(null)}
      />
    </>
  );
}
