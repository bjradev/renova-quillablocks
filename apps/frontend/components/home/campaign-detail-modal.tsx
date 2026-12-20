"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { RiLeafLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { CampaignBudgetChart } from "@/components/campaigns/campaign-budget-chart";
import { CampaignDonationCard } from "@/components/campaigns/campaign-donation-card";
import { CampaignTransparency } from "@/components/campaigns/campaign-transparency";
import { CampaignEvidenceCarousel } from "@/components/campaigns/campaign-evidence-carousel";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import { InstitutionNotice } from "@/components/institutions/institution-notice";
import { usePublicCampaigns } from "@/hooks/use-campaigns";
import { getInstitutionHref, type Campaign } from "@/lib/campaigns";

export interface CampaignDetailModalProps {
  campaign: Campaign | null;
  onClose: () => void;
}

export function CampaignDetailModal({
  campaign,
  onClose,
}: CampaignDetailModalProps) {
  // La versión recién leída: se actualiza sola después de una donación.
  const { campaigns } = usePublicCampaigns();
  const current =
    campaigns.find((item) => item.id === campaign?.id) ?? campaign;

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  if (!current) return null;

  const showEvidence = current.evidence.length > 0;
  // El último entregable es lo que deja el proyecto al terminar.
  const finalDeliverable = current.paymentMilestones.at(-1)?.title;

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
                      {finalDeliverable ? (
                        <div className="absolute inset-x-3 bottom-3 flex items-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
                            <RiLeafLine
                              className="size-3.5 text-accent-600"
                              aria-hidden
                            />
                            {finalDeliverable}
                          </span>
                        </div>
                      ) : null}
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
                        <Link
                          href={getInstitutionHref(current.institution)}
                          className="truncate rounded-sm underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          {current.institution.name}
                        </Link>
                        {current.institution.verifiedAt ? (
                          <InstitutionSeal />
                        ) : null}
                      </span>
                      <span className="hidden text-caption-1-regular text-text-tertiary sm:inline">
                        · {current.institution.verifiedAt ?? "Sin sello vigente"}
                      </span>
                    </div>
                    {current.institution.suspended ? (
                      <InstitutionNotice>
                        Renova suspendió temporalmente a esta organización.
                      </InstitutionNotice>
                    ) : null}

                    <p className="text-body-regular text-text-secondary">
                      {current.summary}
                    </p>
                  </div>

                  <CampaignTransparency campaign={current} />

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

              </div>
            </div>
          </ModalBody>
        </>
      )}
    </Modal>
  );
}
