"use client";

import { useState } from "react";
import { RiArrowLeftRightLine, RiTimeLine } from "@remixicon/react";
import { Button as AriaButton } from "react-aria-components";
import { Chip } from "@/components/base/badges/chip";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionWalletMovementRow } from "@/components/institution/institution-wallet-movement-row";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useInstitutionCampaigns } from "@/hooks/use-campaign-store";
import { formatCurrencyCop } from "@/lib/campaigns";
import {
  COP_PER_USDC,
  formatWalletAmount,
  formatWalletEquivalent,
  summarizeInstitutionWallet,
  type WalletCurrency,
} from "@/lib/institution-wallet";
import { cx } from "@/utils/cx";

export function InstitutionWalletPanel() {
  const { account } = useInstitutionSession();
  const institutionCampaigns = useInstitutionCampaigns(account?.id ?? "");
  const [currency, setCurrency] = useState<WalletCurrency>("USDC");

  if (!account) return null;

  const approved = account.status === "approved";
  const wallet = summarizeInstitutionWallet(
    approved,
    approved ? institutionCampaigns : [],
  );
  const nextCurrency: WalletCurrency = currency === "USDC" ? "COP" : "USDC";
  const swapCurrency = () => setCurrency(nextCurrency);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex flex-col items-center gap-2.5 px-3 pt-5 pb-4">
        {approved ? (
          <>
            <p className="text-caption-1-medium text-text-secondary">
              Disponible
            </p>
            <p
              key={currency}
              className="animate-number-fade text-display-4-semibold text-text-primary tabular-nums"
            >
              {currency === "COP" ? (
                <CopAmount amount={wallet.availableCop} />
              ) : (
                formatWalletAmount(wallet.availableCop, currency)
              )}
            </p>

            <TooltipTrigger>
              <AriaButton
                onPress={swapCurrency}
                aria-label={`Cambiar moneda principal a ${nextCurrency}`}
                className={cx(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default px-2.5 py-1",
                  "text-caption-1-medium text-text-secondary tabular-nums transition-colors duration-150 ease",
                  "hover:border-border-button-hover hover:bg-background-primary-hover hover:text-text-primary",
                  "active:border-border-button-active active:bg-background-primary-active",
                  "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
                )}
              >
                <span key={currency} className="animate-number-fade">
                  {currency === "USDC" ? (
                    <>
                      ≈ <CopAmount amount={wallet.availableCop} /> COP
                    </>
                  ) : (
                    formatWalletEquivalent(wallet.availableCop, currency)
                  )}
                </span>
                <RiArrowLeftRightLine
                  className="size-3.5 shrink-0 text-foreground-icon-tertiary"
                  aria-hidden
                />
              </AriaButton>
              <Tooltip placement="bottom">
                Ver montos en {nextCurrency}
              </Tooltip>
            </TooltipTrigger>

            <div className="flex flex-col items-center gap-1 pt-0.5">
              <Chip variant="caption" color="lime">
                Ya lo puedes usar
              </Chip>
              <p className="text-caption-2-regular text-text-tertiary tabular-nums">
                1 USDC ≈ {formatCurrencyCop(COP_PER_USDC)} COP
              </p>
            </div>
          </>
        ) : (
          <p className="text-center text-body-regular text-text-secondary">
            Cuando Renova apruebe tu organización, aquí verás el dinero de tus
            campañas.
          </p>
        )}
      </div>

      {approved ? (
        <>
          <div className="mx-3 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
            <div className="flex items-center gap-3 p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default">
                <RiTimeLine
                  className="size-4 text-foreground-icon-secondary"
                  aria-hidden
                />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-body-medium text-text-primary">
                  En tus campañas
                </p>
                <p className="text-caption-1-medium text-text-secondary">
                  Aún no se ha entregado
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <p
                  key={`${currency}-primary`}
                  className="animate-number-fade text-body-medium text-text-primary tabular-nums"
                >
                  {currency === "COP" ? (
                    <CopAmount amount={wallet.heldCop} />
                  ) : (
                    formatWalletAmount(wallet.heldCop, currency)
                  )}
                </p>
                <p
                  key={`${currency}-equiv`}
                  className="animate-number-fade text-caption-2-regular text-text-tertiary tabular-nums"
                >
                  {currency === "USDC" ? (
                    <>
                      ≈ <CopAmount amount={wallet.heldCop} /> COP
                    </>
                  ) : (
                    formatWalletEquivalent(wallet.heldCop, currency)
                  )}
                </p>
              </div>
            </div>
          </div>

          <section className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 pt-4 pb-3">
            <h3 className="px-1 text-headline-medium text-text-primary">
              Movimientos
            </h3>
            {wallet.movements.length === 0 ? (
              <p className="px-1 text-body-regular text-text-secondary">
                Todavía no hay movimientos.
              </p>
            ) : (
              <ul className="flex flex-col">
                {wallet.movements.map((movement) => (
                  <InstitutionWalletMovementRow
                    key={movement.id}
                    movement={movement}
                    currency={currency}
                  />
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
