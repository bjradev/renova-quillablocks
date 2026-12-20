"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Chip } from "@/components/base/badges/chip";
import { useCountUp } from "@/hooks/use-count-up";
import { cx } from "@/utils/cx";

export interface SankeyNodeItem {
  id: string;
  label: string;
  value: number;
  color?: string;
  activeColor?: string;
}

export interface SankeyLinkItem {
  sourceId: string;
  targetId: string;
  value: number;
}

export interface SankeyChartCardProps {
  title: string;
  headlineValue: number;
  formatValue: (value: number) => string;
  formatCompactValue?: (value: number) => string;
  sources: SankeyNodeItem[];
  targets: SankeyNodeItem[];
  links: SankeyLinkItem[];
  sourceFooterLabel?: string;
  targetFooterLabel?: string;
  headerControl?: ReactNode;
  className?: string;
}

type HoveredElement =
  | { kind: "source"; id: string }
  | { kind: "target"; id: string }
  | { kind: "link"; sourceId: string; targetId: string }
  | null;

interface PositionedNode extends SankeyNodeItem {
  y: number;
  height: number;
  share: number;
}

interface PositionedLink extends SankeyLinkItem {
  color: string;
  activeColor: string;
  sourceLabel: string;
  targetLabel: string;
  sy0: number;
  sy1: number;
  ty0: number;
  ty1: number;
}

const NODE_WIDTH = 10;
const NODE_GAP = 16;
const MIN_NODE_HEIGHT = 28;
const LABEL_GAP = 12;

function layoutColumn(
  nodes: SankeyNodeItem[],
  totalHeight: number,
  totalValue: number,
): PositionedNode[] {
  if (nodes.length === 0) return [];
  const gapsHeight = Math.max(0, nodes.length - 1) * NODE_GAP;
  const usable = Math.max(totalHeight - gapsHeight, nodes.length * MIN_NODE_HEIGHT);
  const sumValues = nodes.reduce((acc, node) => acc + Math.max(0, node.value), 0);

  const rawHeights = nodes.map((node) => {
    const ratio = sumValues > 0 ? Math.max(0, node.value) / sumValues : 1 / nodes.length;
    return Math.max(MIN_NODE_HEIGHT, ratio * usable);
  });

  const rawSum = rawHeights.reduce((acc, height) => acc + height, 0);
  const scale = rawSum > usable ? usable / rawSum : 1;
  const heights = rawHeights.map((height) => Math.max(18, height * scale));
  const usedHeight = heights.reduce((acc, height) => acc + height, 0) + gapsHeight;

  let cursor = Math.max(0, (totalHeight - usedHeight) / 2);
  return nodes.map((node, index) => {
    const height = heights[index];
    const y = cursor;
    cursor += height + NODE_GAP;
    const share =
      totalValue > 0 ? Math.round((Math.max(0, node.value) / totalValue) * 100) : 0;
    return { ...node, y, height, share };
  });
}

export function SankeyChartCard({
  title,
  headlineValue,
  formatValue,
  formatCompactValue,
  sources,
  targets,
  links,
  sourceFooterLabel,
  targetFooterLabel,
  headerControl,
  className,
}: SankeyChartCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hovered, setHovered] = useState<HoveredElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const formatCompact = formatCompactValue ?? formatValue;
  const totalValue = useMemo(
    () =>
      headlineValue > 0
        ? headlineValue
        : sources.reduce((sum, item) => sum + Math.max(0, item.value), 0),
    [headlineValue, sources],
  );

  const plotHeight = useMemo(
    () => Math.max(248, Math.max(sources.length, targets.length) * 64),
    [sources.length, targets.length],
  );

  const leftLabelWidth = Math.min(200, Math.max(128, Math.round(width * 0.25)));
  const rightLabelWidth = Math.min(228, Math.max(148, Math.round(width * 0.28)));
  const xLeft = leftLabelWidth + LABEL_GAP;
  const xRight = Math.max(
    xLeft + NODE_WIDTH + 80,
    width - rightLabelWidth - LABEL_GAP - NODE_WIDTH,
  );
  const ribbonStart = xLeft + NODE_WIDTH;
  const ribbonEnd = xRight;
  const curveOffset = (ribbonEnd - ribbonStart) * 0.46;

  const { positionedSources, positionedTargets, positionedLinks } = useMemo(() => {
    const pSources = layoutColumn(sources, plotHeight, totalValue);
    const pTargets = layoutColumn(targets, plotHeight, totalValue);

    const sourceMap = new Map(pSources.map((node) => [node.id, node]));
    const targetMap = new Map(pTargets.map((node) => [node.id, node]));
    const sourceOrder = new Map(pSources.map((node, index) => [node.id, index]));
    const targetOrder = new Map(pTargets.map((node, index) => [node.id, index]));

    const validLinks = links.filter(
      (link) =>
        link.value > 0 && sourceMap.has(link.sourceId) && targetMap.has(link.targetId),
    );

    const sourceTotals = new Map<string, number>();
    const targetTotals = new Map<string, number>();
    for (const link of validLinks) {
      sourceTotals.set(
        link.sourceId,
        (sourceTotals.get(link.sourceId) ?? 0) + link.value,
      );
      targetTotals.set(
        link.targetId,
        (targetTotals.get(link.targetId) ?? 0) + link.value,
      );
    }

    const sourceCursors = new Map(pSources.map((node) => [node.id, node.y]));
    const targetCursors = new Map(pTargets.map((node) => [node.id, node.y]));

    const sourceBandMap = new Map<string, { sy0: number; sy1: number }>();
    const sortedByTarget = [...validLinks].sort(
      (a, b) =>
        (sourceOrder.get(a.sourceId) ?? 0) - (sourceOrder.get(b.sourceId) ?? 0) ||
        (targetOrder.get(a.targetId) ?? 0) - (targetOrder.get(b.targetId) ?? 0),
    );
    for (const link of sortedByTarget) {
      const sourceNode = sourceMap.get(link.sourceId)!;
      const denom = sourceTotals.get(link.sourceId) ?? sourceNode.value;
      const thickness = denom > 0 ? (link.value / denom) * sourceNode.height : 0;
      const sy0 = sourceCursors.get(link.sourceId) ?? sourceNode.y;
      const sy1 = sy0 + thickness;
      sourceCursors.set(link.sourceId, sy1);
      sourceBandMap.set(`${link.sourceId}::${link.targetId}`, { sy0, sy1 });
    }

    const targetBandMap = new Map<string, { ty0: number; ty1: number }>();
    const sortedBySource = [...validLinks].sort(
      (a, b) =>
        (targetOrder.get(a.targetId) ?? 0) - (targetOrder.get(b.targetId) ?? 0) ||
        (sourceOrder.get(a.sourceId) ?? 0) - (sourceOrder.get(b.sourceId) ?? 0),
    );
    for (const link of sortedBySource) {
      const targetNode = targetMap.get(link.targetId)!;
      const denom = targetTotals.get(link.targetId) ?? targetNode.value;
      const thickness = denom > 0 ? (link.value / denom) * targetNode.height : 0;
      const ty0 = targetCursors.get(link.targetId) ?? targetNode.y;
      const ty1 = ty0 + thickness;
      targetCursors.set(link.targetId, ty1);
      targetBandMap.set(`${link.sourceId}::${link.targetId}`, { ty0, ty1 });
    }

    const pLinks: PositionedLink[] = sortedByTarget.map((link) => {
      const key = `${link.sourceId}::${link.targetId}`;
      const sourceNode = sourceMap.get(link.sourceId)!;
      const targetNode = targetMap.get(link.targetId)!;
      const sBand = sourceBandMap.get(key) ?? { sy0: sourceNode.y, sy1: sourceNode.y };
      const tBand = targetBandMap.get(key) ?? { ty0: targetNode.y, ty1: targetNode.y };
      return {
        ...link,
        color: sourceNode.color ?? "var(--color-chart-7)",
        activeColor: sourceNode.activeColor ?? sourceNode.color ?? "var(--color-chart-7-active)",
        sourceLabel: sourceNode.label,
        targetLabel: targetNode.label,
        ...sBand,
        ...tBand,
      };
    });

    return {
      positionedSources: pSources,
      positionedTargets: pTargets,
      positionedLinks: pLinks,
    };
  }, [links, plotHeight, sources, targets, totalValue]);

  const activeHeadline = useMemo(() => {
    if (!hovered) {
      return { label: title, value: headlineValue, share: null as number | null };
    }
    if (hovered.kind === "source") {
      const node = positionedSources.find((item) => item.id === hovered.id);
      if (node) return { label: node.label, value: node.value, share: node.share };
    }
    if (hovered.kind === "target") {
      const node = positionedTargets.find((item) => item.id === hovered.id);
      if (node) return { label: node.label, value: node.value, share: node.share };
    }
    if (hovered.kind === "link") {
      const link = positionedLinks.find(
        (item) =>
          item.sourceId === hovered.sourceId && item.targetId === hovered.targetId,
      );
      if (link) {
        const share =
          totalValue > 0 ? Math.round((link.value / totalValue) * 100) : 0;
        return {
          label: `${link.sourceLabel} → ${link.targetLabel}`,
          value: link.value,
          share,
        };
      }
    }
    return { label: title, value: headlineValue, share: null as number | null };
  }, [
    headlineValue,
    hovered,
    positionedLinks,
    positionedSources,
    positionedTargets,
    title,
    totalValue,
  ]);

  const animatedValue = useCountUp(activeHeadline.value, 200);

  function isSourceActive(id: string) {
    if (!hovered) return true;
    if (hovered.kind === "source") return hovered.id === id;
    if (hovered.kind === "link") return hovered.sourceId === id;
    return positionedLinks.some(
      (link) => link.targetId === hovered.id && link.sourceId === id,
    );
  }

  function isTargetActive(id: string) {
    if (!hovered) return true;
    if (hovered.kind === "target") return hovered.id === id;
    if (hovered.kind === "link") return hovered.targetId === id;
    return positionedLinks.some(
      (link) => link.sourceId === hovered.id && link.targetId === id,
    );
  }

  function linkOpacity(link: PositionedLink) {
    if (!hovered) return 0.36;
    if (hovered.kind === "link") {
      return link.sourceId === hovered.sourceId && link.targetId === hovered.targetId
        ? 0.85
        : 0.1;
    }
    if (hovered.kind === "source") {
      return link.sourceId === hovered.id ? 0.72 : 0.1;
    }
    return link.targetId === hovered.id ? 0.72 : 0.1;
  }

  return (
    <section
      className={cx(
        "flex w-full flex-col gap-5 rounded-2xl bg-background-secondary-default p-5",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="truncate text-body-medium text-text-secondary">
            {activeHeadline.label}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-title-1-medium text-text-primary tabular-nums">
              <span className="sm:hidden">{formatCompact(animatedValue)}</span>
              <span className="hidden sm:inline">{formatValue(animatedValue)}</span>
            </p>
            {activeHeadline.share !== null ? (
              <Chip variant="bold" color="neutral">
                {activeHeadline.share}% del total
              </Chip>
            ) : null}
          </div>
        </div>
        {headerControl ? <div className="shrink-0">{headerControl}</div> : null}
      </div>

      {/* Desktop / Tablet Sankey SVG + Crisp HTML Labels */}
      <div
        ref={containerRef}
        className="relative hidden w-full select-none sm:block"
        style={{ height: plotHeight }}
        onMouseLeave={() => setHovered(null)}
      >
        <svg
          width={width}
          height={plotHeight}
          viewBox={`0 0 ${width} ${plotHeight}`}
          className="block overflow-visible"
          role="img"
          aria-label={title}
        >
          {/* Ribbons */}
          {positionedLinks.map((link) => {
            const key = `${link.sourceId}-${link.targetId}`;
            const isHighlighted =
              hovered?.kind === "link" &&
              hovered.sourceId === link.sourceId &&
              hovered.targetId === link.targetId;
            const path = [
              `M ${ribbonStart} ${link.sy0}`,
              `C ${ribbonStart + curveOffset} ${link.sy0}, ${ribbonEnd - curveOffset} ${link.ty0}, ${ribbonEnd} ${link.ty0}`,
              `L ${ribbonEnd} ${link.ty1}`,
              `C ${ribbonEnd - curveOffset} ${link.ty1}, ${ribbonStart + curveOffset} ${link.sy1}, ${ribbonStart} ${link.sy1}`,
              "Z",
            ].join(" ");

            return (
              <path
                key={key}
                d={path}
                fill={isHighlighted ? link.activeColor : link.color}
                fillOpacity={linkOpacity(link)}
                className="cursor-pointer transition-[fill-opacity] duration-150 ease-out outline-none"
                tabIndex={0}
                aria-label={`${link.sourceLabel} a ${link.targetLabel}: ${formatValue(link.value)}`}
                onMouseEnter={() =>
                  setHovered({
                    kind: "link",
                    sourceId: link.sourceId,
                    targetId: link.targetId,
                  })
                }
                onFocus={() =>
                  setHovered({
                    kind: "link",
                    sourceId: link.sourceId,
                    targetId: link.targetId,
                  })
                }
                onBlur={() => setHovered(null)}
              />
            );
          })}

          {/* Left source pill nodes */}
          {positionedSources.map((node) => {
            const active = isSourceActive(node.id);
            const focused = hovered?.kind === "source" && hovered.id === node.id;
            return (
              <rect
                key={node.id}
                x={xLeft}
                y={node.y}
                width={NODE_WIDTH}
                height={node.height}
                rx={4}
                ry={4}
                fill={
                  focused
                    ? (node.activeColor ?? node.color ?? "var(--color-chart-7-active)")
                    : (node.color ?? "var(--color-chart-7)")
                }
                fillOpacity={active ? 1 : 0.3}
                className="cursor-pointer transition-[fill-opacity] duration-150 ease-out outline-none"
                tabIndex={0}
                aria-label={`${node.label}: ${formatValue(node.value)}`}
                onMouseEnter={() => setHovered({ kind: "source", id: node.id })}
                onFocus={() => setHovered({ kind: "source", id: node.id })}
                onBlur={() => setHovered(null)}
              />
            );
          })}

          {/* Right target pill nodes */}
          {positionedTargets.map((node) => {
            const active = isTargetActive(node.id);
            const focused = hovered?.kind === "target" && hovered.id === node.id;
            return (
              <rect
                key={node.id}
                x={xRight}
                y={node.y}
                width={NODE_WIDTH}
                height={node.height}
                rx={4}
                ry={4}
                fill={
                  focused
                    ? "var(--color-text-secondary)"
                    : "var(--color-text-tertiary)"
                }
                fillOpacity={active ? 1 : 0.3}
                className="cursor-pointer transition-[fill-opacity] duration-150 ease-out outline-none"
                tabIndex={0}
                aria-label={`${node.label}: ${node.share}%`}
                onMouseEnter={() => setHovered({ kind: "target", id: node.id })}
                onFocus={() => setHovered({ kind: "target", id: node.id })}
                onBlur={() => setHovered(null)}
              />
            );
          })}
        </svg>

        {/* Left source labels */}
        {positionedSources.map((node) => {
          const active = isSourceActive(node.id);
          return (
            <button
              key={node.id}
              type="button"
              onMouseEnter={() => setHovered({ kind: "source", id: node.id })}
              onFocus={() => setHovered({ kind: "source", id: node.id })}
              onBlur={() => setHovered(null)}
              style={{
                top: node.y + node.height / 2,
                width: leftLabelWidth,
              }}
              title={node.label}
              className={cx(
                "absolute start-0 flex -translate-y-1/2 cursor-pointer flex-col items-end text-right transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-md",
                active ? "opacity-100" : "opacity-40",
              )}
            >
              <span className="max-w-full truncate text-body-2-medium text-text-primary">
                {node.label}
              </span>
              <span className="text-caption-1-medium text-text-tertiary tabular-nums">
                {formatCompact(node.value)}
              </span>
            </button>
          );
        })}

        {/* Right target labels */}
        {positionedTargets.map((node) => {
          const active = isTargetActive(node.id);
          return (
            <button
              key={node.id}
              type="button"
              onMouseEnter={() => setHovered({ kind: "target", id: node.id })}
              onFocus={() => setHovered({ kind: "target", id: node.id })}
              onBlur={() => setHovered(null)}
              style={{
                top: node.y + node.height / 2,
                left: xRight + NODE_WIDTH + LABEL_GAP,
                width: rightLabelWidth,
              }}
              title={node.label}
              className={cx(
                "absolute flex -translate-y-1/2 cursor-pointer items-baseline gap-1.5 text-left transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-md",
                active ? "opacity-100" : "opacity-40",
              )}
            >
              <span className="min-w-0 truncate text-body-2-medium text-text-primary">
                {node.label}
              </span>
              <span className="shrink-0 text-caption-1-medium text-text-tertiary tabular-nums">
                · {node.share}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact mobile stacked breakdown */}
      <div className="flex flex-col gap-4 sm:hidden">
        <div className="flex flex-col gap-2">
          {sourceFooterLabel ? (
            <p className="text-caption-1-semibold text-text-tertiary">
              {sourceFooterLabel}
            </p>
          ) : null}
          {positionedSources.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() =>
                setHovered((prev) =>
                  prev?.kind === "source" && prev.id === node.id
                    ? null
                    : { kind: "source", id: node.id },
                )
              }
              className="flex items-center justify-between gap-3 rounded-xl bg-background-primary-default px-3 py-2.5 text-left shadow-card"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-5 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: node.color ?? "var(--color-chart-7)" }}
                  aria-hidden
                />
                <span className="truncate text-body-2-medium text-text-primary">
                  {node.label}
                </span>
              </span>
              <span className="shrink-0 text-caption-1-medium text-text-secondary tabular-nums">
                {formatCompact(node.value)} · {node.share}%
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {targetFooterLabel ? (
            <p className="text-caption-1-semibold text-text-tertiary">
              {targetFooterLabel}
            </p>
          ) : null}
          {positionedTargets.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() =>
                setHovered((prev) =>
                  prev?.kind === "target" && prev.id === node.id
                    ? null
                    : { kind: "target", id: node.id },
                )
              }
              className="flex items-center justify-between gap-3 rounded-xl bg-background-primary-default px-3 py-2.5 text-left shadow-card"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-5 w-2 shrink-0 rounded-full bg-text-tertiary"
                  aria-hidden
                />
                <span className="truncate text-body-2-medium text-text-primary">
                  {node.label}
                </span>
              </span>
              <span className="shrink-0 text-caption-1-medium text-text-secondary tabular-nums">
                {formatCompact(node.value)} · {node.share}%
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Footer captions */}
      {sourceFooterLabel || targetFooterLabel ? (
        <div className="hidden items-center justify-between gap-4 text-caption-1-medium text-text-tertiary sm:flex">
          <span>{sourceFooterLabel}</span>
          <span>{targetFooterLabel}</span>
        </div>
      ) : null}
    </section>
  );
}
