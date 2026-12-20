"use client";

import { useState } from "react";
import { RiMailLine } from "@remixicon/react";
import * as z from "zod";
import { EmailCodeForm } from "@/components/auth/email-code-form";
import { SessionError } from "@/components/auth/session-error";
import { WalletLoginButton } from "@/components/auth/wallet-login-button";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useEmailLogin } from "@/hooks/use-email-login";

const emailSchema = z.email("Ingresa un correo válido");

/**
 * Entrar para donar sin salir de la campaña: con el correo, y Pollar crea la wallet
 * la primera vez, o con la wallet que la persona ya tiene en su navegador.
 */
export function DonorLogin() {
  const login = useEmailLogin();
  const { error: sessionError, retry, logout } = useInstitutionSession();
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState<string | null>(null);

  if (sessionError) {
    return (
      <SessionError message={sessionError} onRetry={retry} onLogout={logout} />
    );
  }

  if (login.awaitingCode) {
    return (
      <EmailCodeForm
        email={email}
        pending={login.verifying}
        pendingLabel="Verificando código"
        submitLabel="Continuar"
        error={login.error}
        onSubmit={login.verify}
        onResend={() => login.start(email)}
        onBack={login.cancel}
      />
    );
  }

  const error = invalid ?? login.error;
  return (
    <div className="flex flex-col gap-3">
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (login.sending) return;
          const result = emailSchema.safeParse(email.trim());
          if (!result.success) {
            setInvalid(result.error.issues[0]?.message ?? null);
            return;
          }
          setEmail(result.data);
          login.start(result.data);
        }}
      >
        <Input
          label="Tu correo para donar"
          type="email"
          placeholder="tu@correo.com"
          leadingIcon={RiMailLine}
          autoComplete="email"
          hint="Te enviamos un código. No necesitas contraseña."
          value={email}
          onChange={(value) => {
            setEmail(value);
            setInvalid(null);
          }}
          isInvalid={Boolean(error)}
          errorMessage={error ?? undefined}
        />
        <Button
          type="submit"
          className="w-full justify-center"
          leadingIcon={login.sending ? ButtonSpinner : undefined}
          aria-busy={login.sending || undefined}
        >
          {login.sending ? "Enviando código" : "Continuar para donar"}
        </Button>
      </form>
      <WalletLoginButton disabled={login.sending} onStart={login.cancel} />
    </div>
  );
}
