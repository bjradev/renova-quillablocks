"use client";

import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { Chip } from "@/components/base/badges/chip";
import { useCountUp } from "@/hooks/use-count-up";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export interface StageBarItem {
  id: string;
  label: string;
  shortLabel?: string;
  value: number;
  /** 0–100 percentage determining pill width and right-side percentage label. */
  share: number;
  color: string;
  activeColor: string;
  icon: IconComponent;
  /** Secondary copy shown under the headline when this stage is hovered. */
  hoverMeta?: ReactNode;
  /** Optional chip text when this stage is hovered. */
  hoverDelta?: string;
}

export interface StageBarsCardProps {
  title: string;
  headlineValue: number;
  formatValue: (value: number) => string;
  formatCompactValue?: (value: number) => string;
  delta?: string;
  deltaColor?: "lime" | "rose" | "neutral";
  subtitle?: ReactNode;
  stages: StageBarItem[];
  selectedId?: string | null;
  onSelectStage?: (id: string) => void;
  headerControl?: ReactNode;
  className?: string;
}

export function StageBarsCard({
  title,
  headlineValue,
  formatValue,
  formatCompactValue,
  delta,
  deltaColor = "lime",
  subtitle,
  stages,
  selectedId,
  onSelectStage,
  headerControl,
  className,
}: StageBarsCardProps) {
  const [mounted, setMounted] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const activeStage = useMemo(
    () => stages.find((stage) => stage.id === hoveredId) ?? null,
    [hoveredId, stages],
  );

  const displayedValue = activeStage ? activeStage.value : headlineValue;
  const animatedValue = useCountUp(displayedValue, 220);
  const displayedDelta = activeStage?.hoverDelta ?? delta;
  const displayedSubtitle = activeStage?.hoverMeta ?? subtitle;
  const formatCompact = formatCompactValue ?? formatValue;

  return (
    <section
      className={cx(
        "flex w-full flex-col gap-5 rounded-2xl bg-background-secondary-default p-5",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body-medium text-text-secondary">
            {activeStage ? activeStage.label : title}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-title-1-medium text-text-primary tabular-nums">
              <span className="xl:hidden">{formatCompact(animatedValue)}</span>
              <span className="hidden xl:inline">{formatValue(animatedValue)}</span>
            </p>
            {displayedDelta ? (
              <Chip variant="bold" color={deltaColor}>
                {displayedDelta}
              </Chip>
            ) : null}
          </div>
          {displayedSubtitle ? (
            <p className="text-body-2-medium text-text-tertiary tabular-nums">
              {displayedSubtitle}
            </p>
          ) : null}
        </div>
        <div className="shrink-0">{headerControl}</div>
      </div>

      {/* Horizontal pill bars */}
      <div className="flex flex-col gap-2.5">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isHovered = hoveredId === stage.id;
          const isSelected = selectedId === stage.id;
          const dimmed =
            (hoveredId !== null && !isHovered) ||
            (hoveredId === null && selectedId != null && !isSelected);
          const pct = Math.max(0, Math.min(100, stage.share));

          return (
            <button
              key={stage.id}
              type="button"
              onMouseEnter={() => setHoveredId(stage.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(stage.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => onSelectStage?.(stage.id)}
              aria-pressed={isSelected || undefined}
              className={cx(
                "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-1 py-0.5 text-start transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                dimmed && "opacity-45",
              )}
            >
              <span
                className={cx(
                  "w-24 shrink-0 truncate text-right text-body-2-medium transition-colors duration-150 sm:w-28",
                  isHovered || isSelected
                    ? "text-text-primary"
                    : "text-text-secondary",
                )}
              >
                {stage.shortLabel ?? stage.label}
              </span>

              <span className="relative flex h-7 min-w-0 flex-1 items-center overflow-hidden rounded-full bg-chart-track">
                <span
                  className="flex h-full items-center rounded-full pl-1 transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    width: mounted ? `${Math.max(pct, 0)}%` : "0%",
                    minWidth: pct > 0 ? "1.75rem" : "1.75rem",
                    backgroundColor:
                      isHovered || isSelected
                        ? stage.activeColor
                        : stage.color,
                    transitionDelay: mounted ? "0ms" : `${index * 45}ms`,
                  }}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-background-primary-default/85">
                    <Icon
                      className="size-3.5 text-foreground-icon-primary"
                      aria-hidden
                    />
                  </span>
                </span>
              </span>

              <span className="flex w-28 shrink-0 items-baseline justify-end gap-1.5 tabular-nums">
                <span className="text-body-2-medium text-text-primary">
                  {formatCompact(stage.value)}
                </span>
                <span className="w-8 text-right text-caption-1-medium text-text-tertiary">
                  {pct}%
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom white inner stat tiles */}
      <div
        className={cx(
          "grid gap-2.5",
          stages.length === 2 || stages.length === 4
            ? "grid-cols-2"
            : "grid-cols-2 sm:grid-cols-3",
        )}
      >
        {stages.map((stage) => {
          const isHovered = hoveredId === stage.id;
          const isSelected = selectedId === stage.id;
          const dimmed =
            (hoveredId !== null && !isHovered) ||
            (hoveredId === null && selectedId != null && !isSelected);

          return (
            <button
              key={stage.id}
              type="button"
              onMouseEnter={() => setHoveredId(stage.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectStage?.(stage.id)}
              aria-pressed={isSelected || undefined}
              className={cx(
                "flex min-w-0 cursor-pointer flex-col gap-1 rounded-xl bg-background-primary-default p-3 text-start shadow-card transition-[opacity,box-shadow,background-color] duration-150 outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                isSelected && "ring-2 ring-border-focus-ring",
                dimmed && "opacity-55",
              )}
            >
              <span className="flex items-center gap-1.5 text-body-2-medium text-text-secondary">
                <span
                  className="size-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: stage.color }}
                  aria-hidden
                />
                <span className="truncate">
                  {stage.shortLabel ?? stage.label}
                </span>
              </span>
              <span className="text-headline-medium text-text-primary tabular-nums">
                {formatCompact(stage.value)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
