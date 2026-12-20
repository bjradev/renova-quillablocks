"use client";

import { RiArrowLeftLine } from "@remixicon/react";
import { ReviewCampaignItem } from "@/components/admin/review-campaign-item";
import { ButtonLink } from "@/components/base/buttons/button";
import { LoadError } from "@/components/campaigns/load-error";
import { useReviewCampaigns } from "@/hooks/use-campaigns";

export function CampaignReviewDetail({ id }: { id: string }) {
  const query = useReviewCampaigns();
  const campaign = query.data?.find((entry) => entry.id === id);

  return (
    <div className="flex w-full flex-col gap-6">
      <ButtonLink
        href="/admin/campanas"
        variant="secondary"
        size="small"
        leadingIcon={RiArrowLeftLine}
        className="w-fit"
      >
        Volver a campañas
      </ButtonLink>
      {query.error ? (
        <LoadError
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      ) : !query.data ? (
        <div
          aria-busy
          className="h-64 rounded-3xl bg-background-secondary-default"
        />
      ) : !campaign ? (
        <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
          No encontramos esta campaña.
        </p>
      ) : (
        <ReviewCampaignItem campaign={campaign} />
      )}
    </div>
  );
}
