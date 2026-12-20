"use client";

import * as Flags from "country-flag-icons/react/3x2";
import { getCountryDataList } from "countries-list";
import { Select, SelectItem } from "@/components/base/select/select";

export const DEFAULT_PHONE_COUNTRY = "CO";

const COUNTRIES = getCountryDataList()
  .filter((country) => country.iso2 in Flags && country.phone.length > 0)
  .map((country) => ({
    iso2: country.iso2,
    name: country.name,
    dial: country.phone[0],
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

function CountryFlag({ iso2 }: { iso2: string }) {
  if (!(iso2 in Flags)) return null;
  const Flag = Flags[iso2 as keyof typeof Flags];
  return (
    <Flag
      aria-hidden
      className="h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px]"
    />
  );
}

export interface CountryCodeSelectProps {
  value: string;
  onChange: (iso2: string) => void;
  onBlur?: () => void;
}

export function CountryCodeSelect({
  value,
  onChange,
  onBlur,
}: CountryCodeSelectProps) {
  const dial = COUNTRIES.find((country) => country.iso2 === value)?.dial;

  return (
    <Select
      aria-label="Código de país"
      selectedKey={value}
      onSelectionChange={(key) => {
        if (key != null) onChange(String(key));
      }}
      onBlur={onBlur}
      size="sm"
      triggerClassName="h-7 rounded-lg border-0 bg-transparent px-1.5 py-1 shadow-none hover:bg-background-secondary-default focus-visible:ring-0"
      popoverClassName="w-[220px]"
      renderValue={() => (
        <>
          <CountryFlag iso2={value} /> +{dial}
        </>
      )}
    >
      {COUNTRIES.map((country) => (
        <SelectItem key={country.iso2} id={country.iso2} textValue={country.name}>
          <CountryFlag iso2={country.iso2} />
          <span className="flex-1 truncate">{country.name}</span>
          <span className="text-text-tertiary">+{country.dial}</span>
        </SelectItem>
      ))}
    </Select>
  );
}
