import Link from "next/link";
import { RiExternalLinkLine, RiShieldCheckLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { CopAmount } from "@/components/institution/cop-amount";
import { getMilestoneState, type Campaign } from "@/lib/campaigns";
import { formatWalletMovementDate } from "@/lib/institution-wallet";
import { getContractUrl } from "@/lib/stellar-links";

/** A dónde va el dinero: hitos, pagos y donaciones que cualquiera puede comprobar. */
export function CampaignTransparency({ campaign }: { campaign: Campaign }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-1.5 text-body-semibold text-text-primary">
          <RiShieldCheckLine className="size-4 text-accent-600" aria-hidden />
          Qué se va a lograr con el dinero
        </h3>
        {campaign.escrow ? (
          <Link
            href={getContractUrl(campaign.escrow.contractId)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-sm text-caption-1-semibold text-accent-600 underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            Ver fondo protegido
            <RiExternalLinkLine className="size-3.5" aria-hidden />
            <span className="sr-only">(se abre en otra pestaña)</span>
          </Link>
        ) : null}
      </div>

      <p className="text-body-2-regular text-text-secondary">
        Cada pago se entrega cuando Renova aprueba la evidencia de ese
        entregable.
      </p>

      <ol className="flex flex-col gap-2">
        {campaign.paymentMilestones.map((milestone, index) => {
          const state = getMilestoneState(milestone);
          return (
            <li
              key={milestone.id}
              className="flex items-start justify-between gap-3 rounded-2lg bg-background-secondary-default p-3"
            >
              <div className="flex min-w-0 flex-col items-start gap-1">
                <span className="text-body-medium text-text-primary">
                  {index + 1}. {milestone.title}
                </span>
                <Chip variant="caption" color={state.color}>
                  {state.label}
                </Chip>
                {milestone.evidenceTxHash ? (
                  <TransactionLink
                    hash={milestone.evidenceTxHash}
                    label="Evidencia registrada"
                  />
                ) : null}
                {milestone.releaseTxHash ? (
                  <TransactionLink
                    hash={milestone.releaseTxHash}
                    label="Ver el pago"
                  />
                ) : null}
              </div>
              <span className="shrink-0 text-body-medium text-text-primary tabular-nums">
                <CopAmount amount={milestone.amountCop} />
              </span>
            </li>
          );
        })}
      </ol>

      {campaign.donations.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h4 className="text-caption-1-semibold text-text-secondary">
            Últimas donaciones
          </h4>
          <ul className="flex flex-col divide-y divide-separator-border">
            {campaign.donations.slice(0, 5).map((donation) => (
              <li
                key={donation.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <span className="text-body-2-regular text-text-secondary tabular-nums">
                  <span className="text-body-2-medium text-text-primary">
                    <CopAmount amount={donation.amountCop} />
                  </span>{" "}
                  · {formatWalletMovementDate(donation.confirmedAt)}
                  {donation.fromRenova ? (
                    <>
                      {" "}
                      ·{" "}
                      <Link
                        href="/renova"
                        className="rounded-sm text-body-2-medium text-accent-600 underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                      >
                        Aporte de Renova
                      </Link>
                    </>
                  ) : null}
                </span>
                <TransactionLink hash={donation.txHash} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
