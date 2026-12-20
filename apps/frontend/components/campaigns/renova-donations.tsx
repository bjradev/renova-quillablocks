"use client";

import Link from "next/link";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { LoadError } from "@/components/campaigns/load-error";
import { CopAmount } from "@/components/institution/cop-amount";
import { useRenovaDonations } from "@/hooks/use-institution-profile";
import { getInstitutionHref } from "@/lib/campaigns";
import {
  formatCurrencyUsdc,
  formatWalletMovementDate,
} from "@/lib/institution-wallet";

/** A qué causas ha donado la propia Renova, con su comprobante. */
export function RenovaDonations() {
  const { data, error, refetch } = useRenovaDonations();

  if (error) {
    return <LoadError message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) {
    return (
      <div
        aria-busy
        className="h-40 rounded-3xl bg-background-secondary-default"
      />
    );
  }
  if (data.length === 0) {
    return (
      <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
        Renova todavía no ha donado a ninguna campaña.
      </p>
    );
  }

  const total = data.reduce((sum, item) => sum + item.amountCop, 0);
  const causes = new Set(data.map((item) => item.campaignId)).size;

  return (
    <section className="flex flex-col gap-4">
      <p className="text-headline-regular text-text-primary">
        <span className="text-headline-semibold tabular-nums">
          <CopAmount amount={total} />
        </span>{" "}
        en {causes} {causes === 1 ? "campaña" : "campañas"}
      </p>
      <ul className="flex flex-col divide-y divide-separator-border rounded-3xl border border-border-button-default bg-background-primary-default px-5">
        {data.map((donation) => (
          <li
            key={donation.id}
            className="flex flex-wrap items-center justify-between gap-3 py-4"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-body-semibold text-text-primary">
                {donation.campaignTitle}
              </span>
              <span className="text-body-regular text-text-secondary">
                <Link
                  href={getInstitutionHref({ slug: donation.institutionSlug })}
                  className="rounded-sm text-accent-600 underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  {donation.institutionName}
                </Link>{" "}
                · {formatWalletMovementDate(donation.confirmedAt)}
              </span>
              <TransactionLink hash={donation.txHash} />
            </div>
            <p className="flex flex-col sm:items-end">
              <span className="text-title-3-semibold text-text-primary tabular-nums">
                <CopAmount amount={donation.amountCop} />
              </span>
              <span className="text-caption-1-medium text-text-secondary tabular-nums">
                {formatCurrencyUsdc(donation.amountUsdc)}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
