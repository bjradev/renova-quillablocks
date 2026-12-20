"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import {
  RiBuilding2Line,
  RiGlobalLine,
  RiInstagramLine,
  RiLockPasswordLine,
  RiMailLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import {
  CountryCodeSelect,
  DEFAULT_PHONE_COUNTRY,
} from "@/components/auth/country-code-select";
import { getFieldError } from "@/lib/get-field-error";
import { institutionRegisterSchema } from "@/lib/schemas/institution-register-schema";
import { waitForPaint } from "@/lib/wait-for-paint";

export interface InstitutionRegisterFormProps {
  onSuccess: () => void;
}

export function InstitutionRegisterForm({
  onSuccess,
}: InstitutionRegisterFormProps) {
  const [pending, setPending] = useState(false);
  const form = useForm({
    defaultValues: {
      institutionName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneCountry: DEFAULT_PHONE_COUNTRY,
      phoneNumber: "",
      instagram: "",
      website: "",
    },
    validators: {
      onSubmit: institutionRegisterSchema,
    },
    onSubmit: async () => {
      setPending(true);
      await waitForPaint();
      onSuccess();
    },
  });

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
              label="Nombre de la fundación o institución"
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
              label="Correo de la institución"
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
              autoComplete="new-password"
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

      <form.Field name="confirmPassword">
        {(field) => {
          const error = getFieldError(field.state.meta.errors);
          return (
            <Input
              name={field.name}
              label="Confirmar contraseña"
              type="password"
              placeholder="••••••••"
              leadingIcon={RiLockPasswordLine}
              autoComplete="new-password"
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
              placeholder="https://institucion.org"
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

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        leadingIcon={pending ? ButtonSpinner : undefined}
        aria-busy={pending || undefined}
      >
        {pending ? "Enviando solicitud" : "Enviar a revisión de Renova"}
      </Button>
    </form>
  );
}
