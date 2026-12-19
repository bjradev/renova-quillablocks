"use client";

import { useForm } from "@tanstack/react-form";
import { RiLockPasswordLine, RiMailLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { getFieldError } from "@/lib/get-field-error";
import { institutionLoginSchema } from "@/lib/schemas/institution-login-schema";

export interface InstitutionLoginFormProps {
  onSuccess: () => void;
}

export function InstitutionLoginForm({ onSuccess }: InstitutionLoginFormProps) {
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: institutionLoginSchema,
    },
    onSubmit: () => {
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

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
            Iniciar sesión
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
