"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePollar } from "@pollar/react";
import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import {
  RiBuilding2Line,
  RiGlobalLine,
  RiInstagramLine,
  RiMailLine,
} from "@remixicon/react";
import { EmailCodeForm } from "@/components/auth/email-code-form";
import { SessionError } from "@/components/auth/session-error";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import {
  CountryCodeSelect,
  DEFAULT_PHONE_COUNTRY,
} from "@/components/auth/country-code-select";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useEmailLogin } from "@/hooks/use-email-login";
import { getFieldError } from "@/lib/get-field-error";
import {
  institutionRegisterSchema,
  type InstitutionRegisterValues,
} from "@/lib/schemas/institution-register-schema";
import { registerInstitution } from "@/lib/session";

const EMPTY_VALUES: InstitutionRegisterValues = {
  institutionName: "",
  email: "",
  phoneCountry: DEFAULT_PHONE_COUNTRY,
  phoneNumber: "",
  instagram: "",
  website: "",
};

export function InstitutionRegisterForm() {
  const router = useRouter();
  const { getClient } = usePollar();
  const { user, account, error, retry, setUser, logout } =
    useInstitutionSession();
  const emailLogin = useEmailLogin();
  // Datos ya validados que esperan a que la persona confirme su correo.
  const [submitted, setSubmitted] = useState<InstitutionRegisterValues | null>(
    null,
  );

  const { mutate, isPending, error: registerError } = useMutation({
    mutationFn: (values: InstitutionRegisterValues) =>
      registerInstitution(getClient(), {
        name: values.institutionName,
        contactEmail: values.email,
        phoneCountry: values.phoneCountry,
        phoneNumber: values.phoneNumber,
        instagram: values.instagram,
        website: values.website,
      }),
    onSuccess: setUser,
    onSettled: () => setSubmitted(null),
  });

  const hasAccount = Boolean(account);
  useEffect(() => {
    if (hasAccount) router.replace("/panel");
  }, [hasAccount, router]);

  const canRegister = Boolean(user) && !hasAccount && !isPending;
  useEffect(() => {
    if (submitted && canRegister) mutate(submitted);
  }, [submitted, canRegister, mutate]);

  const form = useForm({
    defaultValues: EMPTY_VALUES,
    validators: {
      onSubmit: institutionRegisterSchema,
    },
    onSubmit: ({ value }) => {
      setSubmitted(value);
      if (!user) emailLogin.start(value.email);
    },
  });

  const pending = emailLogin.sending || isPending;
  const formError = registerError?.message ?? emailLogin.error;

  if (error) {
    return (
      <div className="mt-6">
        <SessionError message={error} onRetry={retry} onLogout={logout} />
      </div>
    );
  }

  if (submitted && emailLogin.awaitingCode) {
    return (
      <div className="mt-6">
        <EmailCodeForm
          email={submitted.email}
          pending={emailLogin.verifying}
          pendingLabel="Verificando código"
          submitLabel="Crear mi cuenta"
          error={emailLogin.error}
          onSubmit={emailLogin.verify}
          onResend={() => emailLogin.start(submitted.email)}
          onBack={() => {
            setSubmitted(null);
            emailLogin.cancel();
          }}
        />
      </div>
    );
  }

  return (
    <form
      noValidate
      className="mt-6 flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (pending) return;
        void form.handleSubmit();
      }}
    >
      <form.Field name="institutionName">
        {(field) => {
          const error = getFieldError(field.state.meta.errors);
          return (
            <Input
              name={field.name}
              label="Nombre de la fundación u organización"
              placeholder="Ej. Fundación Caribe Vivo"
              leadingIcon={RiBuilding2Line}
              autoComplete="organization"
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

      <form.Field name="email">
        {(field) => {
          const error = getFieldError(field.state.meta.errors);
          return (
            <Input
              name={field.name}
              label="Correo de la organización"
              type="email"
              placeholder="contacto@organizacion.org"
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

      <form.Field name="phoneNumber">
        {(field) => {
          const error = getFieldError(field.state.meta.errors);
          return (
            <form.Field name="phoneCountry">
              {(countryField) => (
                <Input
                  name={field.name}
                  label="Número de contacto"
                  type="tel"
                  placeholder="300 000 0000"
                  autoComplete="tel-national"
                  isRequired
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={field.handleChange}
                  isInvalid={Boolean(error)}
                  errorMessage={error}
                  leadingAddon={
                    <CountryCodeSelect
                      value={countryField.state.value}
                      onChange={countryField.handleChange}
                      onBlur={countryField.handleBlur}
                    />
                  }
                />
              )}
            </form.Field>
          );
        }}
      </form.Field>

      <form.Field name="instagram">
        {(field) => {
          const error = getFieldError(field.state.meta.errors);
          return (
            <Input
              name={field.name}
              label="Instagram"
              placeholder="@fundacion"
              leadingIcon={RiInstagramLine}
              autoComplete="off"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              isInvalid={Boolean(error)}
              errorMessage={error}
            />
          );
        }}
      </form.Field>

      <form.Field name="website">
        {(field) => {
          const error = getFieldError(field.state.meta.errors);
          return (
            <Input
              name={field.name}
              label="Sitio web"
              type="url"
              placeholder="https://organizacion.org"
              leadingIcon={RiGlobalLine}
              autoComplete="url"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              isInvalid={Boolean(error)}
              errorMessage={error}
            />
          );
        }}
      </form.Field>

      {formError ? (
        <p className="text-body-regular text-text-error-primary" role="alert">
          {formError}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        leadingIcon={pending ? ButtonSpinner : undefined}
        aria-busy={pending || undefined}
      >
        {pending
          ? "Creando cuenta"
          : user
            ? "Registrar organización"
            : "Continuar y verificar correo"}
      </Button>
    </form>
  );
}
