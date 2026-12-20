"use client";

import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { useMunicipalities } from "@/hooks/use-municipalities";
import { COLOMBIA_DEPARTMENT_OPTIONS } from "@/lib/colombia-departments";

export interface LocationValue {
  departmentCode: string;
  municipalityCode: string;
  address: string;
}

/**
 * Departamento, ciudad y dirección. Toda dirección de Renova se pide con estos
 * campos: la lista de ciudades depende del departamento elegido.
 */
export function LocationFields({
  value,
  errors,
  addressHint,
  addressAutoComplete,
  onChange,
}: {
  value: LocationValue;
  errors?: Partial<Record<keyof LocationValue, string>>;
  addressHint?: string;
  addressAutoComplete?: string;
  onChange: (changes: Partial<LocationValue>) => void;
}) {
  const { data, isFetching, isError, refetch } = useMunicipalities();
  const cities = (data ?? []).filter(
    (city) => city.departmentCode === value.departmentCode,
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
      <Select
        label="Departamento"
        placeholder="Elige el departamento"
        isRequired
        validationBehavior="aria"
        isInvalid={Boolean(errors?.departmentCode)}
        errorMessage={errors?.departmentCode}
        selectedKey={value.departmentCode || null}
        onSelectionChange={(key) => {
          if (key == null || key === value.departmentCode) return;
          const nextCities = (data ?? []).filter(
            (city) => city.departmentCode === key,
          );
          onChange({
            departmentCode: String(key),
            // La ciudad anterior no es de este departamento. Bogotá solo tiene una.
            municipalityCode:
              nextCities.length === 1 ? nextCities[0].code : "",
          });
        }}
        className="w-full"
      >
        {COLOMBIA_DEPARTMENT_OPTIONS.map((department) => (
          <SelectItem key={department.code} id={department.code}>
            {department.name}
          </SelectItem>
        ))}
      </Select>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Select
          label="Ciudad o municipio"
          hint={
            value.departmentCode ? undefined : "Primero elige el departamento."
          }
          placeholder={isFetching ? "Cargando ciudades" : "Elige la ciudad"}
          isRequired
          validationBehavior="aria"
          isInvalid={Boolean(errors?.municipalityCode)}
          errorMessage={errors?.municipalityCode}
          isDisabled={!value.departmentCode || !data}
          selectedKey={value.municipalityCode || null}
          onSelectionChange={(key) => {
            if (key != null) onChange({ municipalityCode: String(key) });
          }}
          className="w-full"
        >
          {cities.map((city) => (
            <SelectItem key={city.code} id={city.code}>
              {city.name}
            </SelectItem>
          ))}
        </Select>
        {isError ? (
          <Button
            type="button"
            variant="ghost"
            size="small"
            className="w-fit"
            onClick={() => void refetch()}
          >
            No cargaron las ciudades. Reintentar
          </Button>
        ) : null}
      </div>

      <div className="sm:col-span-2">
        <Input
          label="Dirección"
          hint={addressHint}
          placeholder="Ej. Calle 17 # 8-42, barrio Rebolo"
          autoComplete={addressAutoComplete}
          isRequired
          value={value.address}
          onChange={(address) => onChange({ address })}
          isInvalid={Boolean(errors?.address)}
          errorMessage={errors?.address}
        />
      </div>
    </div>
  );
}
