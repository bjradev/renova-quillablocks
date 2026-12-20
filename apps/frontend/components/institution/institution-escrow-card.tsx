"use client";

import { RiExternalLinkLine, RiShieldCheckLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useUsdcBalance } from "@/hooks/use-usdc-balance";
import type { Campaign } from "@/lib/campaigns";
import { getContractUrl } from "@/lib/stellar-links";

/** El contrato que guarda las donaciones. Renova lo crea al aprobar la campaña. */
export function InstitutionEscrowCard({ campaign }: { campaign: Campaign }) {
  const usdc = useUsdcBalance();

  if (!campaign.escrow) return null;

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-notification-success-background text-notification-success-foreground">
          <RiShieldCheckLine className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-headline-semibold text-text-primary">
            Fondo protegido activo
          </h2>
          <p className="text-body-regular text-text-secondary">
            Las donaciones quedan en un contrato. Cada entregable se paga cuando
            Renova aprueba su evidencia.
          </p>
          {usdc.needsActivation ? (
            <p className="text-body-medium text-text-primary">
              Primero activa USDC en tu billetera. Sin eso no puedes recibir los
              pagos.
            </p>
          ) : null}
          {usdc.error ? (
            <p
              className="text-body-regular text-text-error-primary"
              role="alert"
            >
              {usdc.error}
            </p>
          ) : null}
        </div>
      </div>
      {usdc.needsActivation ? (
        <Button
          className="w-fit shrink-0"
          leadingIcon={usdc.isActivating ? ButtonSpinner : undefined}
          aria-busy={usdc.isActivating || undefined}
          onClick={() => {
            if (!usdc.isActivating) usdc.activate();
          }}
        >
          {usdc.isActivating ? "Activando USDC" : "Activar USDC"}
        </Button>
      ) : (
        <ButtonLink
          href={getContractUrl(campaign.escrow.contractId)}
          target="_blank"
          rel="noreferrer"
          variant="secondary"
          size="small"
          trailingIcon={RiExternalLinkLine}
          className="w-fit shrink-0"
        >
          Ver contrato
        </ButtonLink>
      )}
    </section>
  );
}
