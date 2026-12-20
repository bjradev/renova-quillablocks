"use client";

import { RiCheckboxCircleFill, RiPlayFill } from "@remixicon/react";
import type { StrengtheningVideo } from "@/lib/institution-strengthening";
import { cx } from "@/utils/cx";

export function InstitutionStrengtheningLesson({
  video,
  selected,
  watched,
  onSelect,
}: {
  video: StrengtheningVideo;
  selected: boolean;
  watched: boolean;
  onSelect: () => void;
}) {
  const Icon = watched ? RiCheckboxCircleFill : RiPlayFill;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cx(
        "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-left",
        "outline-none transition-colors duration-150 ease",
        "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        selected && "bg-background-secondary-default",
      )}
    >
      <Icon
        className={cx(
          "size-4 shrink-0",
          watched ? "text-status-lime-text" : "text-foreground-icon-secondary",
        )}
        aria-hidden
      />
      <span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">
        {video.title}
      </span>
      <span className="shrink-0 text-caption-1-medium text-text-secondary tabular-nums">
        {video.durationLabel}
      </span>
    </button>
  );
}
