"use client";

import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { formatCurrencyCop, parseCopInput, sumAmountCop } from "@/lib/campaigns";

export interface MoneyField {
  title: string;
  amountCop: number;
}

export function InstitutionCampaignMoneyFields({
  title,
  description,
  addLabel,
  itemLabel,
  titlePlaceholder,
  items,
  goalCop,
  onChange,
}: {
  title: string;
  description?: string;
  addLabel: string;
  itemLabel: string;
  titlePlaceholder: string;
  items: MoneyField[];
  goalCop: number;
  onChange: (items: MoneyField[]) => void;
}) {
  const totalCop = sumAmountCop(items);
  const matchesGoal = goalCop > 0 && totalCop === goalCop;

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-headline-semibold text-text-primary">{title}</h2>
          {description ? (
            <p className="text-body-regular text-text-secondary">{description}</p>
          ) : null}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="small"
          leadingIcon={RiAddLine}
          onClick={() => onChange([...items, { title: "", amountCop: 0 }])}
        >
          {addLabel}
        </Button>
      </div>
      {items.map((item, index) => (
        <div key={`${itemLabel}-${index}`} className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
          <Input
            aria-label={`${itemLabel} ${index + 1}`}
            placeholder={titlePlaceholder}
            value={item.title}
            onChange={(value) => {
              const next = [...items];
              next[index] = { ...item, title: value };
              onChange(next);
            }}
          />
          <Input
            aria-label={`Monto de ${itemLabel.toLowerCase()} ${index + 1}`}
            placeholder="Ej. 500000"
            inputMode="numeric"
            value={item.amountCop ? String(item.amountCop) : ""}
            onChange={(value) => {
              const next = [...items];
              next[index] = { ...item, amountCop: parseCopInput(value) };
              onChange(next);
            }}
          />
          <Button
            type="button"
            variant="ghost"
            iconOnly
            leadingIcon={RiDeleteBinLine}
            aria-label={`Quitar ${itemLabel.toLowerCase()} ${index + 1}`}
            disabled={items.length === 1}
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
          />
        </div>
      ))}
      <p
        className={
          matchesGoal
            ? "text-caption-1-medium text-text-secondary tabular-nums"
            : "text-caption-1-medium text-text-primary tabular-nums"
        }
      >
        Van {formatCurrencyCop(totalCop)} de {formatCurrencyCop(goalCop)}
        {goalCop > 0 && !matchesGoal
          ? ". La suma debe coincidir con el dinero que necesitan."
          : matchesGoal
            ? ". La suma ya coincide."
            : ""}
      </p>
    </section>
  );
}
