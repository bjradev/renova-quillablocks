"use client";

import { useState } from "react";
import {
  InstitutionAuthModal,
  type InstitutionAuthMode,
} from "@/components/home/institution-auth-modal";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { InstitutionsHeroBento } from "@/components/institutions/institutions-hero-bento";
import { InstitutionsProcessBento } from "@/components/institutions/institutions-process-bento";

export function InstitutionsPageClient() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<InstitutionAuthMode>("register");

  const handleOpenAuth = (mode: InstitutionAuthMode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader onOpenAuth={handleOpenAuth} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:gap-10 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <InstitutionsHeroBento onOpenAuth={handleOpenAuth} />
        <InstitutionsProcessBento onOpenAuth={handleOpenAuth} />
      </main>

      <SiteFooter onOpenAuth={handleOpenAuth} />

      <InstitutionAuthModal
        isOpen={authModalOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
