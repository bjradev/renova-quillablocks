"use client";

import { useState } from "react";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { DonationCertificateModal } from "@/components/campaigns/donation-certificate-modal";
import { DonorLogin } from "@/components/campaigns/donor-login";
import { LoadError } from "@/components/campaigns/load-error";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { CampaignDetailModal } from "@/components/home/campaign-detail-modal";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useMyDonations } from "@/hooks/use-campaigns";
import { usePageReady } from "@/hooks/use-page-ready";
import type { UserDonation } from "@/lib/campaign-api";
import { formatCurrencyCop, type Campaign } from "@/lib/campaigns";
import {
  formatCurrencyUsdc,
  formatWalletMovementDate,
} from "@/lib/institution-wallet";

const STATUS: Record<
  UserDonation["status"],
  { label: string; color: ChipColor }
> = {
  pending: { label: "Confirmando", color: "yellow" },
  confirmed: { label: "Confirmada", color: "lime" },
  failed: { label: "No se completó", color: "neutral" },
};

function DonationItem({
  donation,
  onOpen,
  onCertify,
}: {
  donation: UserDonation;
  onOpen: () => void;
  onCertify: () => void;
}) {
  const { campaign } = donation;
  const paid = campaign.paymentMilestones.filter(
    (milestone) => milestone.status === "released",
  ).length;
  const status = STATUS[donation.status];

  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-headline-semibold text-text-primary">
          {campaign.title}
        </h2>
        <p className="text-body-regular text-text-secondary">
          {campaign.institution.name} ·{" "}
          {formatWalletMovementDate(donation.createdAt)}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Chip variant="caption" color={status.color}>
            {status.label}
          </Chip>
          {donation.status === "confirmed" ? (
            <span className="text-caption-1-medium text-text-secondary">
              {paid} de {campaign.paymentMilestones.length} entregables pagados
            </span>
          ) : null}
          {donation.txHash ? <TransactionLink hash={donation.txHash} /> : null}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-4">
        <p className="flex flex-col sm:items-end">
          <span className="text-title-2-semibold text-text-primary tabular-nums">
            {formatCurrencyCop(donation.amountCop)}
          </span>
          <span className="text-caption-1-medium text-text-secondary tabular-nums">
            {formatCurrencyUsdc(donation.amountUsdc)}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {donation.certificate ? (
            <ButtonLink
              href={`/donaciones/certificado/${donation.id}`}
              variant="secondary"
              size="small"
            >
              Ver certificado
            </ButtonLink>
          ) : donation.status === "confirmed" ? (
            <Button variant="secondary" size="small" onClick={onCertify}>
              Pedir certificado
            </Button>
          ) : null}
          <Button variant="secondary" size="small" onClick={onOpen}>
            Ver campaña
          </Button>
        </div>
      </div>
    </li>
  );
}

export function MyDonationsPage() {
  const { ready, user } = useInstitutionSession();
  const pageReady = usePageReady(ready);
  const query = useMyDonations();
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [certifying, setCertifying] = useState<string | null>(null);
  const donations = query.data ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">
            Mis donaciones
          </h1>
          <p className="text-body-regular text-text-secondary">
            Tus aportes y en qué va cada campaña que apoyaste.
          </p>
        </div>

        {!pageReady || (user && query.isPending) ? (
          <div aria-busy className="flex flex-col gap-4">
            <div className="h-28 rounded-3xl bg-background-secondary-default" />
            <div className="h-28 rounded-3xl bg-background-secondary-default" />
          </div>
        ) : !user ? (
          <section className="w-full max-w-md rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <DonorLogin />
          </section>
        ) : query.error ? (
          <LoadError
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        ) : donations.length === 0 ? (
          <section className="flex flex-col items-start gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <p className="text-body-regular text-text-secondary">
              Todavía no has donado a ninguna campaña.
            </p>
            <ButtonLink href="/campanas" size="small">
              Explorar campañas
            </ButtonLink>
          </section>
        ) : (
          <ul className="flex flex-col gap-4">
            {donations.map((donation) => (
              <DonationItem
                key={donation.id}
                donation={donation}
                onOpen={() => setSelected(donation.campaign)}
                onCertify={() => setCertifying(donation.id)}
              />
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
      {certifying ? (
        <DonationCertificateModal
          donationId={certifying}
          onClose={() => setCertifying(null)}
        />
      ) : null}
      <CampaignDetailModal
        campaign={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
