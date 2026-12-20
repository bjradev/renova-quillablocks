"use client";

/* eslint-disable @next/next/no-img-element */
import { RiMapPin2Line, RiTimeLine, RiVerifiedBadgeFill } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { CopAmount } from "@/components/institution/cop-amount";
import { getFundingPercentage, type Campaign } from "@/lib/campaigns";

export function CampaignList({
  campaigns,
  onSelectCampaign,
}: {
  campaigns: Campaign[];
  onSelectCampaign: (campaign: Campaign) => void;
}) {
  return (
    <ul className="flex flex-col gap-3">
      {campaigns.map((campaign) => {
        const percentage = getFundingPercentage(campaign.raisedCop, campaign.goalCop);
        return (
          <li key={campaign.id}>
            <button
              type="button"
              onClick={() => onSelectCampaign(campaign)}
              className="flex w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default text-start shadow-card outline-none transition-colors duration-150 hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:flex-row"
            >
              <div className="relative aspect-[16/10] w-full shrink-0 bg-background-secondary-default sm:aspect-auto sm:w-48">
                <img
                  src={campaign.imageUrl}
                  alt=""
                  className="size-full object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <Avatar
                      size="sm"
                      color={campaign.institution.avatarColor}
                      initials={campaign.institution.initials}
                    />
                    <span className="inline-flex min-w-0 items-center gap-1 text-caption-1-semibold text-text-primary">
                      <span className="truncate">{campaign.institution.name}</span>
                      <RiVerifiedBadgeFill
                        className="size-3.5 shrink-0 text-accent-600"
                        aria-hidden
                      />
                    </span>
                  </span>
                  <Chip
                    variant="caption"
                    color={campaign.status === "active" ? "lime" : "gray"}
                  >
                    {campaign.status === "active" ? "Activa" : "Completada"}
                  </Chip>
                </div>
                <h3 className="text-headline-semibold text-text-primary">
                  {campaign.title}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-caption-1-medium text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <RiMapPin2Line className="size-3.5 text-accent-600" aria-hidden />
                    {campaign.location}
                  </span>
                  {campaign.status === "active" ? (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <RiTimeLine className="size-3.5" aria-hidden />
                      {campaign.daysLeft} días
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-body-semibold text-text-primary tabular-nums">
                      <CopAmount amount={campaign.raisedCop} />
                      <span className="ms-1.5 text-caption-1-regular text-text-secondary">
                        de <CopAmount amount={campaign.goalCop} />
                      </span>
                    </span>
                    <span className="text-caption-1-semibold text-accent-600 tabular-nums">
                      {percentage}%
                    </span>
                  </div>
                  <ProgressBar
                    aria-label={`Progreso de recaudación: ${percentage}%`}
                    value={percentage}
                    showValueLabel={false}
                    size="md"
                  />
                </div>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
