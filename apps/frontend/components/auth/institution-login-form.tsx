"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePollar } from "@pollar/react";
import { useForm } from "@tanstack/react-form";
import { RiMailLine } from "@remixicon/react";
import { EmailCodeForm } from "@/components/auth/email-code-form";
import { WalletLoginButton } from "@/components/auth/wallet-login-button";
import { SessionError } from "@/components/auth/session-error";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner, Spinner } from "@/components/base/spinner/spinner";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useEmailLogin } from "@/hooks/use-email-login";
import { getFieldError } from "@/lib/get-field-error";
import { institutionLoginSchema } from "@/lib/schemas/institution-login-schema";
import { getHomePath } from "@/lib/session";

export function InstitutionLoginForm() {
  const router = useRouter();
  const { isAuthenticated } = usePollar();
  const { user, error, retry, logout } = useInstitutionSession();
  const emailLogin = useEmailLogin();
  const [email, setEmail] = useState("");

  const destination = user ? getHomePath(user) : null;
  const entering =
    Boolean(destination) || isAuthenticated || emailLogin.authenticated;
  useEffect(() => {
    if (destination) router.replace(destination);
  }, [destination, router]);

  const form = useForm({
    defaultValues: { email: "" },
    validators: {
      onSubmit: institutionLoginSchema,
    },
    onSubmit: ({ value }) => {
      setEmail(value.email);
      emailLogin.start(value.email);
    },
  });

  if (error) {
    return (
      <div className="mt-6">
        <SessionError message={error} onRetry={retry} onLogout={logout} />
      </div>
    );
  }

  return (
    <div className="mt-7 flex flex-col gap-5">
      {entering ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background-full"
          role="status"
          aria-live="polite"
        >
          <RenovaLogo variant="full" size="lg" />
          <Spinner size="xl" aria-label="Cargando información" />
        </div>
      ) : null}

      {emailLogin.awaitingCode ? (
        <EmailCodeForm
          email={email}
          pending={emailLogin.verifying}
          pendingLabel="Verificando código"
          submitLabel="Entrar"
          error={emailLogin.error}
          onSubmit={emailLogin.verify}
          onResend={() => emailLogin.start(email)}
          onBack={emailLogin.cancel}
        />
      ) : (
        <>
          <form
            noValidate
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (emailLogin.sending) return;
              void form.handleSubmit();
            }}
          >
            <form.Field name="email">
              {(field) => {
                const fieldError = getFieldError(field.state.meta.errors);
                return (
                  <Input
                    name={field.name}
                    label="Correo"
                    type="email"
                    placeholder="tu@correo.com"
                    leadingIcon={RiMailLine}
                    autoComplete="email"
                    isRequired
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={field.handleChange}
                    isInvalid={Boolean(fieldError)}
                    errorMessage={fieldError}
                  />
                );
              }}
            </form.Field>

            {emailLogin.error ? <FormAlert message={emailLogin.error} /> : null}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              leadingIcon={emailLogin.sending ? ButtonSpinner : undefined}
              aria-busy={emailLogin.sending || undefined}
            >
              {emailLogin.sending ? "Enviando código" : "Continuar con mi correo"}
            </Button>
          </form>
          <WalletLoginButton
            disabled={emailLogin.sending}
            onStart={emailLogin.cancel}
          />
        </>
      )}
    </div>
  );
}
