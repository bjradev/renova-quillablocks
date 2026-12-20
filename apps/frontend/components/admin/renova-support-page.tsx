"use client";

import { RenovaDonationButton } from "@/components/admin/renova-donation-button";
import { LoadError } from "@/components/campaigns/load-error";
import { RenovaDonations } from "@/components/campaigns/renova-donations";
import { CopAmount } from "@/components/institution/cop-amount";
import { usePublicCampaigns } from "@/hooks/use-campaigns";
import { canDonateToCampaign, getCampaignRemainingCop } from "@/lib/campaigns";

export function RenovaSupportPage() {
  const { campaigns, isLoading, error, refetch } = usePublicCampaigns();
  const open = campaigns.filter(canDonateToCampaign);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">
          Aportes de Renova
        </h1>
        <p className="text-body-regular text-text-secondary">
          Dona a nombre de Renova con tu billetera. Cada aporte aparece en la
          campaña y en la página pública de aportes.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-title-2-medium text-text-primary">
          Campañas que reciben donaciones
        </h2>
        {error ? (
          <LoadError message={error} onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div
            aria-busy
            className="h-24 rounded-3xl bg-background-secondary-default"
          />
        ) : open.length === 0 ? (
          <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
            Ahora no hay campañas abiertas.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-separator-border rounded-3xl border border-border-button-default bg-background-primary-default px-5">
            {open.map((campaign) => (
              <li
                key={campaign.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-body-semibold text-text-primary">
                    {campaign.title}
                  </span>
                  <span className="text-body-regular text-text-secondary">
                    {campaign.institution.name} · faltan{" "}
                    <CopAmount amount={getCampaignRemainingCop(campaign)} />
                  </span>
                </div>
                <RenovaDonationButton campaign={campaign} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-title-2-medium text-text-primary">
          Lo que ha donado Renova
        </h2>
        <RenovaDonations />
      </section>
    </div>
  );
}
