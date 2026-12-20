"use client";

import { useState } from "react";
import {
  RiCheckLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiRefreshLine,
} from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { formatCurrencyUsdc } from "@/lib/institution-wallet";
import { USDC_FAUCET_URL } from "@/lib/stellar-links";

/** Saldo del donante y, si no le alcanza, cómo conseguir USDC de prueba. */
export function DonorWallet({
  address,
  isExternal,
  balance,
  neededUsdc,
  needsActivation,
  isActivating,
  error,
  isLoading,
  onActivate,
  onRefresh,
}: {
  address: string | null;
  /** La wallet es de la persona, no la que crea Pollar. */
  isExternal: boolean;
  balance: number | null;
  neededUsdc: number;
  /** La wallet todavía no acepta USDC. */
  needsActivation: boolean;
  isActivating: boolean;
  error: string | null;
  isLoading: boolean;
  onActivate: () => void;
  onRefresh: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!address) {
    return (
      <p className="text-caption-1-medium text-text-secondary" role="status">
        Estamos creando tu wallet…
      </p>
    );
  }

  const missing =
    !needsActivation &&
    balance !== null &&
    neededUsdc > 0 &&
    balance < neededUsdc;

  return (
    <div className="flex flex-col gap-2 rounded-2lg bg-background-secondary-default p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption-1-medium text-text-secondary">
          {isExternal
            ? `${address.slice(0, 4)}…${address.slice(-4)} · saldo:`
            : "Tu saldo:"}{" "}
          <span className="text-caption-1-semibold text-text-primary tabular-nums">
            {balance === null ? "consultando" : formatCurrencyUsdc(balance)}
          </span>
        </p>
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={isLoading ? ButtonSpinner : RiRefreshLine}
          aria-label="Actualizar saldo"
          onClick={onRefresh}
        />
      </div>
      {needsActivation ? (
        <>
          <p className="text-caption-1-medium text-text-primary">
            Tu wallet todavía no acepta USDC, la moneda de las donaciones.
            Actívalo una sola vez.
          </p>
          <Button
            variant="secondary"
            size="small"
            className="w-fit"
            leadingIcon={isActivating ? ButtonSpinner : RiCheckLine}
            aria-busy={isActivating || undefined}
            onClick={() => {
              if (!isActivating) onActivate();
            }}
          >
            {isActivating ? "Activando USDC" : "Activar USDC"}
          </Button>
        </>
      ) : null}
      {error ? (
        <p
          className="text-caption-1-medium text-text-error-primary"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {missing ? (
        <>
          <p className="text-caption-1-medium text-text-primary">
            Necesitas {formatCurrencyUsdc(neededUsdc)}. Estamos en red de
            prueba: copia tu dirección y pide USDC gratis en Circle, red Stellar
            Testnet.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="small"
              leadingIcon={copied ? RiCheckLine : RiFileCopyLine}
              onClick={() =>
                void navigator.clipboard
                  .writeText(address)
                  .then(() => setCopied(true))
                  .catch(() => setCopied(false))
              }
            >
              {copied ? "Dirección copiada" : "Copiar dirección"}
            </Button>
            <ButtonLink
              href={USDC_FAUCET_URL}
              target="_blank"
              rel="noreferrer"
              variant="secondary"
              size="small"
              trailingIcon={RiExternalLinkLine}
            >
              Pedir USDC
            </ButtonLink>
          </div>
        </>
      ) : null}
    </div>
  );
}
