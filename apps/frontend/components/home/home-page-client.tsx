"use client";

import { useState } from "react";
import { CampaignDetailModal } from "@/components/home/campaign-detail-modal";
import { CampaignsSection } from "@/components/home/campaigns-section";
import { HeroBento } from "@/components/home/hero-bento";
import {
  InstitutionAuthModal,
  type InstitutionAuthMode,
} from "@/components/home/institution-auth-modal";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import type { Campaign } from "@/lib/campaigns";

export function HomePageClient() {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<InstitutionAuthMode>("login");

  const handleOpenAuth = (mode: InstitutionAuthMode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader onOpenAuth={handleOpenAuth} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:gap-10 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <HeroBento />
        <CampaignsSection onSelectCampaign={setSelectedCampaign} />
      </main>

      <SiteFooter onOpenAuth={handleOpenAuth} />

      <CampaignDetailModal
        campaign={selectedCampaign}
        onClose={() => setSelectedCampaign(null)}
      />

      <InstitutionAuthModal
        isOpen={authModalOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
