"use client";

import { RiFlagLine, RiHandCoinLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { CopAmount } from "@/components/institution/cop-amount";
import {
  formatWalletAmount,
  formatWalletMovementDate,
  type InstitutionWalletMovement,
  type WalletCurrency,
} from "@/lib/institution-wallet";

export function InstitutionWalletMovementRow({
  movement,
  currency,
}: {
  movement: InstitutionWalletMovement;
  currency: WalletCurrency;
}) {
  const incoming = movement.kind === "donation";
  const Icon = incoming ? RiHandCoinLine : RiFlagLine;

  return (
    <li className="flex items-center gap-3 rounded-2xl px-1 py-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default">
        <Icon
          className="size-4 text-foreground-icon-secondary"
          aria-hidden
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-body-medium text-text-primary">
          {movement.title}
        </p>
        <p className="line-clamp-2 text-caption-1-medium text-text-secondary">
          {movement.campaignTitle}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <Chip variant="subtle" color={incoming ? "lime" : "gray"}>
          <span key={currency} className="animate-number-fade tabular-nums">
            {incoming ? "+" : "−"}
            {currency === "COP" ? (
              <CopAmount amount={movement.amountCop} />
            ) : (
              formatWalletAmount(movement.amountCop, currency)
            )}
          </span>
        </Chip>
        <p className="text-caption-1-regular text-text-tertiary">
          {formatWalletMovementDate(movement.occurredAt)}
        </p>
      </div>
    </li>
  );
}
