"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { RiLockPasswordLine, RiMailLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { getFieldError } from "@/lib/get-field-error";
import { MOCK_INSTITUTION_ACCOUNTS } from "@/lib/mock-session";
import { institutionLoginSchema } from "@/lib/schemas/institution-login-schema";

export function InstitutionLoginForm() {
  const router = useRouter();
  const { login } = useInstitutionSession();
  const [authError, setAuthError] = useState<string>();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: institutionLoginSchema,
    },
    onSubmit: ({ value }) => {
      const accepted = login(value.email, value.password);
      if (!accepted) {
        setAuthError("Correo o contraseña incorrectos");
        return;
      }
      router.push("/panel");
    },
  });

  return (
    <div className="mt-6 flex flex-col gap-4">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setAuthError(undefined);
          void form.handleSubmit();
        }}
      >
        <form.Field name="email">
          {(field) => {
            const error = getFieldError(field.state.meta.errors);
            return (
              <Input
                name={field.name}
                label="Correo institucional"
                type="email"
                placeholder="contacto@institucion.org"
                leadingIcon={RiMailLine}
                autoComplete="email"
                isRequired
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
                isInvalid={Boolean(error)}
                errorMessage={error}
              />
            );
          }}
        </form.Field>

        <form.Field name="password">
          {(field) => {
            const error = getFieldError(field.state.meta.errors);
            return (
              <Input
                name={field.name}
                label="Contraseña"
                type="password"
                placeholder="••••••••"
                leadingIcon={RiLockPasswordLine}
                autoComplete="current-password"
                isRequired
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
                isInvalid={Boolean(error)}
                errorMessage={error}
              />
            );
          }}
        </form.Field>

        {authError ? (
          <p className="text-body-regular text-text-secondary">{authError}</p>
        ) : null}

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
              Iniciar sesión
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-secondary-default p-3">
        <p className="text-caption-1-semibold text-text-primary">Cuentas de prueba</p>
        {MOCK_INSTITUTION_ACCOUNTS.map((account) => (
          <button
            key={account.id}
            type="button"
            className="rounded-xl px-2 py-1.5 text-left outline-none transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            onClick={() => {
              form.setFieldValue("email", account.email);
              form.setFieldValue("password", account.password);
              setAuthError(undefined);
            }}
          >
            <span className="block text-body-medium text-text-primary">
              {account.status === "approved"
                ? "Institución aprobada"
                : "Institución no aprobada"}
            </span>
            <span className="block text-caption-1-medium text-text-secondary">
              {account.email} · {account.password}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
