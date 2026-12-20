"use client";

import { LoadError } from "@/components/campaigns/load-error";
import { InstagramPublisher } from "@/components/institution/instagram-publisher";
import { useInstitutionCampaign } from "@/hooks/use-campaigns";

export function InstagramPublishPage({ campaignId }: { campaignId: string }) {
  const { campaign, ready, error, refetch } =
    useInstitutionCampaign(campaignId);

  if (error) {
    return <LoadError message={error} onRetry={() => void refetch()} />;
  }
  if (!ready) {
    return (
      <div
        aria-busy
        className="h-96 rounded-3xl bg-background-secondary-default"
      />
    );
  }
  if (!campaign) {
    return (
      <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
        No encontramos esta campaña.
      </p>
    );
  }
  return <InstagramPublisher key={campaign.id} campaign={campaign} />;
}
