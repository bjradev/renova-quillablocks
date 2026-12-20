"use client";

/* eslint-disable @next/next/no-img-element */
import {
  RiCheckLine,
  RiLeafLine,
  RiVerifiedBadgeFill,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { CampaignBudgetChart } from "@/components/campaigns/campaign-budget-chart";
import { CampaignDonationCard } from "@/components/campaigns/campaign-donation-card";
import { CampaignEvidenceCarousel } from "@/components/campaigns/campaign-evidence-carousel";
import { useCampaign } from "@/hooks/use-campaign-store";
import type { Campaign } from "@/lib/campaigns";

export interface CampaignDetailModalProps {
  campaign: Campaign | null;
  onClose: () => void;
}

export function CampaignDetailModal({
  campaign,
  onClose,
}: CampaignDetailModalProps) {
  const liveCampaign = useCampaign(campaign?.id ?? "");
  const current = liveCampaign ?? campaign;

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  if (!current) return null;

  const showEvidence = current.evidence.length > 0;
  const highlights = current.deliverables.slice(0, 3);

  return (
    <Modal isOpen onOpenChange={handleOpenChange} size="2xl">
      {({ close }) => (
        <>
          <ModalHeader
            title={current.title}
            description={`${current.institution.name} · ${current.location}`}
            closeLabel="Cerrar detalle de campaña"
          />

          <ModalBody>
            <div className="grid grid-cols-1 items-start gap-5 pb-1 md:grid-cols-[minmax(0,1fr)_336px] lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
              <div className="contents md:flex md:min-w-0 md:flex-col md:gap-5">
                <div className="order-1">
                  {showEvidence ? (
                    <CampaignEvidenceCarousel
                      key={current.id}
                      items={current.evidence}
                      title={current.title}
                    />
                  ) : (
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border-button-default bg-background-secondary-default md:aspect-[16/9]">
                      <img
                        src={current.imageUrl}
                        alt={current.imageAlt}
                        className="size-full object-cover"
                      />
                      <div className="absolute inset-x-3 bottom-3 flex items-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
                          <RiLeafLine
                            className="size-3.5 text-accent-600"
                            aria-hidden
                          />
                          {current.impactHighlight}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="order-3 flex min-w-0 flex-col gap-5">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        size="sm"
                        color={current.institution.avatarColor}
                        initials={current.institution.initials}
                      />
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-body-semibold text-text-primary">
                        <span className="truncate">{current.institution.name}</span>
                        <RiVerifiedBadgeFill
                          className="size-4 shrink-0 text-accent-600"
                          aria-label="Sello Renova"
                        />
                      </span>
                      <span className="hidden text-caption-1-regular text-text-tertiary sm:inline">
                        · {current.institution.verifiedAt}
                      </span>
                    </div>

                    <p className="text-body-regular text-text-secondary">
                      {current.summary}
                    </p>
                  </div>

                  <CampaignBudgetChart campaign={current} />
                </div>
              </div>

              <div className="contents md:sticky md:top-0 md:flex md:min-w-0 md:flex-col md:gap-4">
                <CampaignDonationCard
                  key={current.id}
                  campaign={current}
                  onClose={close}
                  className="order-2"
                />

                {highlights.length > 0 ? (
                  <section className="order-4 flex flex-col gap-2.5 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
                    <h3 className="text-body-semibold text-text-primary">
                      Qué se va a lograr
                    </h3>
                    <ul className="flex flex-col gap-2">
                      {highlights.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start gap-2 text-body-2-regular text-text-secondary"
                        >
                          <RiCheckLine
                            className="mt-0.5 size-4 shrink-0 text-accent-600"
                            aria-hidden
                          />
                          <span>{item.title}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            </div>
          </ModalBody>
        </>
      )}
    </Modal>
  );
}
