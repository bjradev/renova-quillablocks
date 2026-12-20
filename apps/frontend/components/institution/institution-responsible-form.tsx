"use client";

import { usePollar } from "@pollar/react";
import { RiLockLine } from "@remixicon/react";
import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { LocationFields } from "@/components/base/form/location-fields";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { getFieldError } from "@/lib/get-field-error";
import { saveResponsible } from "@/lib/onboarding";
import {
  DOCUMENT_TYPES,
  responsibleSchema,
  type ResponsibleValues,
} from "@/lib/schemas/responsible-schema";
import type { PersonProfile } from "@/lib/session";

type TextFieldName = Exclude<
  keyof ResponsibleValues,
  "documentType" | "departmentCode" | "municipalityCode" | "address"
>;

const TEXT_FIELDS: Record<
  TextFieldName,
  { label: string; placeholder: string; autoComplete: string }
> = {
  firstName: {
    label: "Nombre",
    placeholder: "Ej. Ana María",
    autoComplete: "given-name",
  },
  lastName: {
    label: "Apellido",
    placeholder: "Ej. Ruiz Pérez",
    autoComplete: "family-name",
  },
  documentNumber: {
    label: "Número de documento",
    placeholder: "Ej. 1045678901",
    autoComplete: "off",
  },
};

export function InstitutionResponsibleForm({
  profile,
  onSaved,
  onCancel,
}: {
  profile: PersonProfile | null;
  onSaved: () => void;
  /** Solo cuando ya hay datos guardados a los que volver. */
  onCancel?: () => void;
}) {
  const { getClient } = usePollar();
  const { setUser } = useInstitutionSession();
  const { mutate, isPending, error } = useMutation({
    mutationFn: (values: ResponsibleValues) =>
      saveResponsible(getClient(), values),
    onSuccess: (user) => {
      setUser(user);
      onSaved();
    },
  });

  const defaultValues: ResponsibleValues = {
    firstName: profile?.firstName ?? "",
    lastName: profile?.lastName ?? "",
    documentType: profile?.documentType ?? "",
    documentNumber: profile?.documentNumber ?? "",
    departmentCode: profile?.departmentCode ?? "",
    municipalityCode: profile?.municipalityCode ?? "",
    address: profile?.address ?? "",
  };
  const form = useForm({
    defaultValues,
    validators: { onSubmit: responsibleSchema },
    onSubmit: ({ value }) => mutate(value),
  });

  const renderText = (name: TextFieldName) => (
    <form.Field name={name}>
      {(field) => {
        const fieldError = getFieldError(field.state.meta.errors);
        return (
          <Input
            name={field.name}
            {...TEXT_FIELDS[name]}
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
  );

  const renderSelect = (
    name: "documentType" | "departmentCode",
    label: string,
    placeholder: string,
    options: readonly { id: string; label: string }[],
  ) => (
    <form.Field name={name}>
      {(field) => {
        const fieldError = getFieldError(field.state.meta.errors);
        return (
          <Select
            label={label}
            placeholder={placeholder}
            isRequired
            validationBehavior="aria"
            isInvalid={Boolean(fieldError)}
            errorMessage={fieldError}
            selectedKey={field.state.value || null}
            onSelectionChange={(key) => {
              if (key != null) field.handleChange(String(key));
            }}
            onBlur={field.handleBlur}
            className="w-full"
          >
            {options.map((option) => (
              <SelectItem key={option.id} id={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
        );
      }}
    </form.Field>
  );

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!isPending) void form.handleSubmit();
      }}
    >
      <div className="flex flex-col gap-4">
        <p className="text-caption-1-semibold text-text-secondary">
          Identificación
        </p>
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          {renderText("firstName")}
          {renderText("lastName")}
          {renderSelect(
            "documentType",
            "Tipo de documento",
            "Elige el tipo",
            DOCUMENT_TYPES,
          )}
          {renderText("documentNumber")}
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-separator-border pt-5">
        <p className="text-caption-1-semibold text-text-secondary">Residencia</p>
        <form.Field name="departmentCode">
          {(department) => (
            <form.Field name="municipalityCode">
              {(municipality) => (
                <form.Field name="address">
                  {(address) => (
                    <LocationFields
                      value={{
                        departmentCode: department.state.value,
                        municipalityCode: municipality.state.value,
                        address: address.state.value,
                      }}
                      errors={{
                        departmentCode: getFieldError(
                          department.state.meta.errors,
                        ),
                        municipalityCode: getFieldError(
                          municipality.state.meta.errors,
                        ),
                        address: getFieldError(address.state.meta.errors),
                      }}
                      addressAutoComplete="street-address"
                      onChange={(changes) => {
                        if (changes.departmentCode !== undefined) {
                          department.handleChange(changes.departmentCode);
                        }
                        if (changes.municipalityCode !== undefined) {
                          municipality.handleChange(changes.municipalityCode);
                        }
                        if (changes.address !== undefined) {
                          address.handleChange(changes.address);
                        }
                      }}
                    />
                  )}
                </form.Field>
              )}
            </form.Field>
          )}
        </form.Field>
      </div>

      <p className="flex items-start gap-2 text-caption-1-regular text-text-secondary">
        <RiLockLine
          className="mt-0.5 size-3.5 shrink-0 text-foreground-icon-secondary"
          aria-hidden
        />
        <span>
          Solo el equipo de Renova ve estos datos. Nunca se publican ni se
          guardan en la blockchain.
        </span>
      </p>

      {error ? <FormAlert message={error.message} /> : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          leadingIcon={isPending ? ButtonSpinner : undefined}
          aria-busy={isPending || undefined}
        >
          {isPending ? "Guardando datos" : "Guardar datos"}
        </Button>
        {onCancel ? (
          <Button variant="secondary" disabled={isPending} onClick={onCancel}>
            Cancelar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
