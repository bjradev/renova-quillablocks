import type { ReactNode } from "react";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";

/** Flat section for a seal request step: number/title, status chip, and content without card clutter. */
export function InstitutionSealStep({
  stepNumber,
  title,
  description,
  status,
  statusColor,
  divided = false,
  children,
}: {
  stepNumber?: number;
  title: string;
  description: string;
  status: string;
  statusColor: ChipColor;
  divided?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      className={cx(
        "flex min-w-0 flex-col gap-5",
        divided && "border-t border-dashed border-separator-border pt-7",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 basis-60 items-start gap-3">
          {stepNumber !== undefined ? (
            <span
              aria-hidden
              className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-background-secondary-default text-caption-1-semibold text-text-secondary tabular-nums"
            >
              {stepNumber}
            </span>
          ) : null}
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">{title}</h2>
            <p className="text-body-2-regular text-text-secondary">
              {description}
            </p>
          </div>
        </div>
        <Chip color={statusColor} role="status">
          {status}
        </Chip>
      </div>
      {children}
    </section>
  );
}
