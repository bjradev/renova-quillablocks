"use client";

import { useState } from "react";
import { ReviewCampaignItem } from "@/components/admin/review-campaign-item";
import { DonorLogin } from "@/components/campaigns/donor-login";
import { LoadError } from "@/components/campaigns/load-error";
import { CampaignDetailModal } from "@/components/home/campaign-detail-modal";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useReviewCampaigns } from "@/hooks/use-campaigns";
import { usePageReady } from "@/hooks/use-page-ready";
import type { Campaign } from "@/lib/campaigns";

export function ReviewPage() {
  const { ready, user } = useInstitutionSession();
  const pageReady = usePageReady(ready);
  const query = useReviewCampaigns();
  const [selected, setSelected] = useState<Campaign | null>(null);
  const campaigns = query.data ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">
            Revisión de campañas
          </h1>
          <p className="text-body-regular text-text-secondary">
            Al aprobar firmas el fondo protegido. La campaña se publica cuando
            el fondo queda en la red.
          </p>
        </div>

        {!pageReady || (user?.isSuperAdmin && query.isPending) ? (
          <div aria-busy className="flex flex-col gap-4">
            <div className="h-28 rounded-3xl bg-background-secondary-default" />
            <div className="h-28 rounded-3xl bg-background-secondary-default" />
          </div>
        ) : !user ? (
          <section className="w-full max-w-md rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <DonorLogin />
          </section>
        ) : !user.isSuperAdmin ? (
          <p className="text-body-regular text-text-secondary">
            Solo el equipo de Renova puede revisar campañas.
          </p>
        ) : query.error ? (
          <LoadError
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        ) : campaigns.length === 0 ? (
          <p className="text-body-regular text-text-secondary">
            No hay campañas esperando revisión.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {campaigns.map((campaign) => (
              <ReviewCampaignItem
                key={campaign.id}
                campaign={campaign}
                onOpen={() => setSelected(campaign)}
              />
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
      <CampaignDetailModal
        campaign={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
