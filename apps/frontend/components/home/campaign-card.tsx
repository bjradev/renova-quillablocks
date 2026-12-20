"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  RiMapPin2Line,
  RiTimeLine,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import {
  getFundingPercentage,
  getInstitutionHref,
  type Campaign,
} from "@/lib/campaigns";
import { cx } from "@/utils/cx";

export interface CampaignCardProps {
  campaign: Campaign;
  featured?: boolean;
  onSelect: (campaign: Campaign) => void;
}

export function CampaignCard({
  campaign,
  featured = false,
  onSelect,
}: CampaignCardProps) {
  const percentage = getFundingPercentage(campaign.raisedCop, campaign.goalCop);

  return (
    <article
      className={cx(
        "group relative flex overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card",
        "transition-colors duration-150 hover:border-border-button-hover focus-within:ring-2 focus-within:ring-border-focus-ring",
        featured ? "flex-col md:col-span-2 md:min-h-[280px] md:flex-row" : "flex-col",
      )}
    >
      <div
        className={cx(
          "relative overflow-hidden bg-background-secondary-default",
          featured
            ? "aspect-[16/10] w-full shrink-0 md:aspect-auto md:w-[48%]"
            : "aspect-[16/10] w-full shrink-0",
        )}
      >
        <img
          src={campaign.imageUrl}
          alt={campaign.imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          {featured ? (
            <Chip variant="caption" color="lime" className="rounded-full px-2.5 shadow-xs">
              Campaña destacada
            </Chip>
          ) : (
            <span />
          )}

          {campaign.status === "active" ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-border-button-default bg-background-primary-default/90 px-2.5 py-1 text-caption-1-medium text-text-primary backdrop-blur-md tabular-nums">
              <RiTimeLine className="size-3.5 text-foreground-icon-secondary" aria-hidden />
              {campaign.daysLeft}d
            </span>
          ) : (
            <Chip
              variant="caption"
              color="gray"
              className="rounded-full px-2.5 shadow-xs"
            >
              Completada
            </Chip>
          )}
        </div>

        <div className="absolute inset-x-3 bottom-3 flex items-center">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-2.5 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
            <RiMapPin2Line className="size-3.5 shrink-0 text-accent-600" aria-hidden />
            <span className="truncate">{campaign.location}</span>
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        <div className="flex flex-col gap-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar
              size="sm"
              color={campaign.institution.avatarColor}
              initials={campaign.institution.initials}
            />
            <span className="inline-flex min-w-0 items-center gap-1 text-caption-1-semibold text-text-primary">
              {/* Por encima del botón que abre toda la tarjeta. */}
              <Link
                href={getInstitutionHref(campaign.institution)}
                className="relative z-10 truncate rounded-sm underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                {campaign.institution.name}
              </Link>
              {campaign.institution.verifiedAt ? (
                <InstitutionSeal className="size-3.5" />
              ) : null}
            </span>
          </div>

          <h3
            className={cx(
              "line-clamp-2 text-text-primary",
              featured ? "text-title-2-semibold" : "text-headline-semibold",
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(campaign)}
              className="cursor-pointer text-start outline-none after:absolute after:inset-0"
            >
              {campaign.title}
            </button>
          </h3>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="min-w-0 text-body-semibold text-text-primary tabular-nums">
              <CopAmount amount={campaign.raisedCop} />
              <span className="ms-1.5 text-caption-1-regular text-text-secondary">
                de <CopAmount amount={campaign.goalCop} />
              </span>
            </span>
            <span className="shrink-0 text-caption-1-semibold text-accent-600 tabular-nums">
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
    </article>
  );
}
