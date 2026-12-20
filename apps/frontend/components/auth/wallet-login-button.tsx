"use client";

import { RiExternalLinkLine, RiWallet3Line } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useWalletLogin } from "@/hooks/use-wallet-login";
import { VARIAL_URL } from "@/lib/stellar-links";

/** La otra forma de entrar: con la wallet de Stellar que ya está en el navegador. */
export function WalletLoginButton({
  disabled = false,
  onStart,
}: {
  disabled?: boolean;
  /** Antes de abrir la wallet, para dejar a un lado un intento con correo. */
  onStart?: () => void;
}) {
  const login = useWalletLogin();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-separator-border" />
        <span className="text-caption-1-medium text-text-secondary">o</span>
        <span className="h-px flex-1 bg-separator-border" />
      </div>

      <Button
        variant="secondary"
        className="w-full justify-center"
        leadingIcon={login.pending ? ButtonSpinner : RiWallet3Line}
        aria-busy={login.pending || undefined}
        disabled={disabled}
        onClick={() => {
          if (login.pending) return;
          onStart?.();
          login.start();
        }}
      >
        {login.pending
          ? login.signing
            ? "Firma en tu wallet para entrar"
            : login.entering
              ? "Entrando"
              : "Conectando tu wallet"
          : "Continuar con mi wallet"}
      </Button>

      {login.entering ? null : login.pending ? (
        <Button
          variant="ghost"
          size="small"
          className="w-full justify-center"
          onClick={login.cancel}
        >
          Cancelar
        </Button>
      ) : login.notInstalled ? (
        <div
          className="flex flex-col items-start gap-2 rounded-2lg bg-background-secondary-default p-3"
          role="status"
        >
          <p className="text-caption-1-medium text-text-primary">
            No encontramos Varial en este navegador. Instálala y recarga la
            página, o continúa con tu correo.
          </p>
          <ButtonLink
            href={VARIAL_URL}
            target="_blank"
            rel="noreferrer"
            variant="secondary"
            size="small"
            trailingIcon={RiExternalLinkLine}
          >
            Instalar Varial
          </ButtonLink>
        </div>
      ) : login.error ? (
        <FormAlert message={login.error} />
      ) : (
        <p className="text-center text-caption-1-regular text-text-secondary">
          Funciona con Varial, antes Freighter.
        </p>
      )}
    </div>
  );
}
