"use client";

import {
  RiAddLine,
  RiCheckboxCircleFill,
  RiDeleteBinLine,
  RiErrorWarningLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { FormSection } from "@/components/base/form/form-section";
import { Input } from "@/components/base/input/input";
import { formatCurrencyCop, parseCopInput, sumAmountCop } from "@/lib/campaigns";
import { cx } from "@/utils/cx";

export interface MoneyField {
  title: string;
  amountCop: number;
}

export function InstitutionCampaignMoneyFields({
  title,
  description,
  addLabel,
  itemLabel,
  amountLabel,
  titlePlaceholder,
  items,
  goalCop,
  divided = false,
  onChange,
}: {
  title: string;
  description?: string;
  addLabel: string;
  itemLabel: string;
  amountLabel: string;
  titlePlaceholder: string;
  items: MoneyField[];
  /** Lo que deben sumar los montos. Sin este valor, la suma es la meta. */
  goalCop?: number;
  divided?: boolean;
  onChange: (items: MoneyField[]) => void;
}) {
  const totalCop = sumAmountCop(items);
  const diffCop = (goalCop ?? totalCop) - totalCop;
  const matchesGoal = totalCop > 0 && diffCop === 0 && goalCop !== undefined;
  const exceedsGoal = diffCop < 0;

  return (
    <FormSection divided={divided} title={title} description={description}>
      <div className="flex flex-col gap-3">
        <div
          aria-hidden
          className="hidden grid-cols-[24px_1fr_184px_36px] items-center gap-3 text-caption-1-medium text-text-secondary sm:grid"
        >
          <span>#</span>
          <span>{itemLabel}</span>
          <span>{amountLabel}</span>
          <span />
        </div>

        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <div
              key={`${itemLabel}-${index}`}
              className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-[24px_1fr_184px_36px] sm:gap-3"
            >
              <span className="hidden text-caption-1-medium text-text-secondary tabular-nums sm:block">
                {String(index + 1).padStart(2, "0")}
              </span>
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
              <div className="flex items-center gap-2 sm:contents">
                <Input
                  aria-label={`${amountLabel} de ${itemLabel.toLowerCase()} ${index + 1}`}
                  placeholder="500.000"
                  inputMode="numeric"
                  leadingAddon={
                    <span className="select-none text-body-medium text-text-secondary">
                      $
                    </span>
                  }
                  trailingAddon={
                    <span className="select-none text-caption-1-medium text-text-secondary">
                      COP
                    </span>
                  }
                  inputClassName="tabular-nums"
                  value={item.amountCop ? item.amountCop.toLocaleString("es-CO") : ""}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...item, amountCop: parseCopInput(value) };
                    onChange(next);
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="small"
                  iconOnly
                  leadingIcon={RiDeleteBinLine}
                  aria-label={`Quitar ${itemLabel.toLowerCase()} ${index + 1}`}
                  disabled={items.length === 1}
                  onClick={() =>
                    onChange(items.filter((_, itemIndex) => itemIndex !== index))
                  }
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onChange([...items, { title: "", amountCop: 0 }])}
          className="mt-1 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-body-2-medium text-accent-700 transition-colors duration-150 hover:bg-accent-50 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <RiAddLine className="size-4 shrink-0" aria-hidden />
          {addLabel}
        </button>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-background-secondary-default px-4 py-3">
          <div className="flex items-center gap-2 text-body-2-medium text-text-primary tabular-nums">
            {matchesGoal ? (
              <RiCheckboxCircleFill
                className="size-4 shrink-0 text-accent-600"
                aria-hidden
              />
            ) : exceedsGoal ? (
              <RiErrorWarningLine
                className="size-4 shrink-0 text-text-error-primary"
                aria-hidden
              />
            ) : null}
            <span>
              {goalCop === undefined
                ? "Meta de la campaña:"
                : "Total asignado:"}{" "}
              <strong>{formatCurrencyCop(totalCop)}</strong>
              {goalCop !== undefined ? ` de ${formatCurrencyCop(goalCop)}` : ""}
            </span>
          </div>

          {goalCop !== undefined ? (
            <span
              className={cx(
                "text-caption-1-medium tabular-nums",
                matchesGoal
                  ? "text-accent-700"
                  : exceedsGoal
                    ? "text-text-error-primary"
                    : "text-text-secondary",
              )}
            >
              {matchesGoal
                ? "Cuadra con el presupuesto"
                : exceedsGoal
                  ? `Excede por ${formatCurrencyCop(Math.abs(diffCop))}`
                  : `Faltan ${formatCurrencyCop(diffCop)} por asignar`}
            </span>
          ) : null}
        </div>
      </div>
    </FormSection>
  );
}
