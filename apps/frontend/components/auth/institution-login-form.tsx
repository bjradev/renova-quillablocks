"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { RiMailLine } from "@remixicon/react";
import { EmailCodeForm } from "@/components/auth/email-code-form";
import { SessionError } from "@/components/auth/session-error";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner, Spinner } from "@/components/base/spinner/spinner";
import { RenovaLogo } from "@/components/brand/renova-logo";
import {
  DEMO_ACCOUNTS_ENABLED,
  useInstitutionSession,
} from "@/components/institution/institution-session-provider";
import { useEmailLogin } from "@/hooks/use-email-login";
import { getFieldError } from "@/lib/get-field-error";
import { MOCK_INSTITUTION_ACCOUNTS } from "@/lib/mock-session";
import { institutionLoginSchema } from "@/lib/schemas/institution-login-schema";
import { getHomePath } from "@/lib/session";

export function InstitutionLoginForm() {
  const router = useRouter();
  const { user, account, error, retry, loginDemo, logout } =
    useInstitutionSession();
  const emailLogin = useEmailLogin();
  const [email, setEmail] = useState("");

  const destination = user ? getHomePath(user) : account ? "/panel" : null;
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
    <div className="mt-6 flex flex-col gap-4">
      {destination ? (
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
        <form
          noValidate
          className="flex flex-col gap-4"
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

          {emailLogin.error ? (
            <p className="text-body-regular text-text-error-primary" role="alert">
              {emailLogin.error}
            </p>
          ) : null}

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
      )}

      {DEMO_ACCOUNTS_ENABLED && !emailLogin.awaitingCode ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-3">
          <p className="text-caption-1-semibold text-text-primary">
            Cuentas de prueba con datos de ejemplo
          </p>
          {MOCK_INSTITUTION_ACCOUNTS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              className="rounded-xl px-2 py-1.5 text-left outline-none transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              onClick={() => loginDemo(demo)}
            >
              <span className="block text-body-medium text-text-primary">
                {demo.status === "approved"
                  ? "Organización aprobada"
                  : "Organización no aprobada"}
              </span>
              <span className="block text-caption-1-medium text-text-secondary">
                {demo.name}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
