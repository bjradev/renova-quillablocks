"use client";

import { useState, type ReactNode } from "react";
import { Chip } from "@/components/base/badges/chip";
import { useCountUp } from "@/hooks/use-count-up";
import { cx } from "@/utils/cx";

export interface FunnelStage {
  id: string;
  label: string;
  value: number;
  color: string;
}

/** Cada etapa se dibuja en una caja de 100 × 100 que se estira a su columna. */
const BOX = 100;
/** Hasta aquí la etapa va recta; después se angosta hacia la siguiente. */
const TAPER_START = 45;
/** Alto de la etapa más grande, para que sus halos quepan en la caja. */
const MAX_HEIGHT = 84;
/** Una etapa vacía sigue siendo una línea visible. */
const MIN_HEIGHT = 2;
/** De afuera hacia adentro: dos halos y el cuerpo. */
const LAYERS = [
  { spread: 8, opacity: 0.18 },
  { spread: 4, opacity: 0.3 },
  { spread: 0, opacity: 1 },
];

const stageHeight = (share: number) =>
  Math.max(MIN_HEIGHT, share * MAX_HEIGHT);

/** Silueta de una etapa: entra con su alto y sale con el de la siguiente. */
function stagePath(from: number, to: number, spread: number) {
  const start = from / 2 + spread;
  const end = to / 2 + spread;
  const mid = BOX / 2;
  const bend = (TAPER_START + BOX) / 2;
  return [
    `M0 ${mid - start}`,
    `H${TAPER_START}`,
    `C${bend} ${mid - start} ${bend} ${mid - end} ${BOX} ${mid - end}`,
    `V${mid + end}`,
    `C${bend} ${mid + end} ${bend} ${mid + start} ${TAPER_START} ${mid + start}`,
    "H0Z",
  ].join(" ");
}

/**
 * Embudo horizontal: el alto de cada etapa es su parte de la primera. Al pasar por
 * una etapa, o enfocarla, el titular muestra su valor y las demás se atenúan.
 */
export function FunnelChartCard({
  title,
  stages,
  subtitle,
  headerControl,
  formatValue = (value) => value.toLocaleString("es-CO"),
  className,
}: {
  title: string;
  /** En orden; ninguna debería superar a la primera. */
  stages: FunnelStage[];
  subtitle?: ReactNode;
  headerControl?: ReactNode;
  formatValue?: (value: number) => string;
  className?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const top = stages[0]?.value ?? 0;
  const shares = stages.map((stage) =>
    top > 0 ? Math.min(1, stage.value / top) : 0,
  );
  const activeIndex = stages.findIndex((stage) => stage.id === activeId);
  const active = stages[activeIndex];
  const headline = useCountUp(active?.value ?? top, 220);
  const percent = (index: number) => `${Math.round(shares[index] * 100)}%`;

  return (
    <section
      className={cx(
        "flex w-full flex-col gap-5 rounded-2xl bg-background-secondary-default p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body-medium text-text-secondary">
            {active?.label ?? title}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-title-1-medium text-text-primary tabular-nums">
              {formatValue(headline)}
            </p>
            {active ? (
              <Chip variant="bold" color="neutral">
                {percent(activeIndex)}
              </Chip>
            ) : null}
          </div>
          {subtitle ? (
            <p className="text-body-2-medium text-text-tertiary">{subtitle}</p>
          ) : null}
        </div>
        {headerControl ? <div className="shrink-0">{headerControl}</div> : null}
      </div>

      <div
        className="flex h-44 gap-1 sm:h-56"
        onPointerLeave={() => setActiveId(null)}
      >
        {stages.map((stage, index) => {
          const from = stageHeight(shares[index]);
          const to = stageHeight(shares[index + 1] ?? shares[index]);
          return (
            <button
              key={stage.id}
              type="button"
              aria-label={`${stage.label}: ${formatValue(stage.value)}, ${percent(index)}`}
              onPointerEnter={() => setActiveId(stage.id)}
              onFocus={() => setActiveId(stage.id)}
              onBlur={() => setActiveId(null)}
              className={cx(
                "relative min-w-0 flex-1 rounded-sm outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                active && active.id !== stage.id && "opacity-40",
              )}
            >
              <svg
                viewBox={`0 0 ${BOX} ${BOX}`}
                preserveAspectRatio="none"
                className="absolute inset-0 size-full"
                style={{ color: stage.color }}
                aria-hidden
              >
                {LAYERS.map((layer) => (
                  <path
                    key={layer.spread}
                    d={stagePath(from, to, layer.spread)}
                    fill="currentColor"
                    fillOpacity={layer.opacity}
                  />
                ))}
              </svg>
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background-primary-default px-2 py-0.5 text-caption-1-semibold text-text-primary tabular-nums">
                {percent(index)}
              </span>
            </button>
          );
        })}
      </div>

      {/* En pantallas anchas cada dato queda debajo de su etapa. */}
      <ul className="grid grid-cols-2 gap-2 sm:flex">
        {stages.map((stage) => (
          <li
            key={stage.id}
            onPointerEnter={() => setActiveId(stage.id)}
            onPointerLeave={() => setActiveId(null)}
            className={cx(
              "flex min-w-0 flex-1 flex-col gap-1 rounded-xl bg-background-primary-default p-3 shadow-card transition-opacity duration-150",
              active && active.id !== stage.id && "opacity-55",
            )}
          >
            <span className="flex items-center gap-1.5 text-body-2-medium text-text-secondary">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: stage.color }}
                aria-hidden
              />
              <span className="truncate">{stage.label}</span>
            </span>
            <span className="text-headline-medium text-text-primary tabular-nums">
              {formatValue(stage.value)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
