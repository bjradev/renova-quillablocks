"use client";

import { RiFolderFill } from "@remixicon/react";
import { cx } from "@/utils/cx";

export function InstitutionTemplateFolder({
  name,
  meta,
  selected,
  onSelect,
}: {
  name: string;
  meta: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cx(
        "flex min-h-[112px] w-full cursor-pointer flex-col items-start gap-3 rounded-3xl",
        "border bg-background-primary-default p-4 text-left",
        "outline-none transition-colors duration-150 ease",
        "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        selected
          ? "border-border-focus-ring bg-background-secondary-default"
          : "border-border-button-default",
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-2xl bg-background-secondary-default">
        <RiFolderFill
          className="size-5 shrink-0 text-foreground-icon-secondary"
          aria-hidden
        />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="line-clamp-2 text-body-medium text-text-primary">
          {name}
        </span>
        <span className="text-caption-1-medium text-text-secondary">{meta}</span>
      </span>
    </button>
  );
}
