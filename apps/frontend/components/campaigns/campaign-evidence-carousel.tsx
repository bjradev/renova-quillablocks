"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiFileTextLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import type { CampaignEvidence } from "@/lib/campaigns";
import { cx } from "@/utils/cx";

export function CampaignEvidenceCarousel({
  items,
  title,
}: {
  items: CampaignEvidence[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;

  const current = items[Math.min(index, items.length - 1)] ?? items[0];
  const last = items.length - 1;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label={`Evidencia de ${title}`}
      className="flex flex-col gap-2"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border-button-default bg-background-secondary-default">
        {current.previewUrl && current.mimeType?.startsWith("video/") ? (
          <video
            src={current.previewUrl}
            controls
            playsInline
            className="size-full object-contain"
          >
            {current.name}
          </video>
        ) : current.previewUrl ? (
          <img
            src={current.previewUrl}
            alt={current.name}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 px-6 text-center">
            <RiFileTextLine
              className="size-8 text-foreground-icon-secondary"
              aria-hidden
            />
            <p className="text-body-medium text-text-primary">{current.name}</p>
          </div>
        )}

        {items.length > 1 ? (
          <>
            <Button
              variant="secondary"
              size="small"
              iconOnly
              leadingIcon={RiArrowLeftSLine}
              aria-label="Evidencia anterior"
              className="absolute start-3 top-1/2 -translate-y-1/2"
              disabled={index === 0}
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            />
            <Button
              variant="secondary"
              size="small"
              iconOnly
              leadingIcon={RiArrowRightSLine}
              aria-label="Evidencia siguiente"
              className="absolute end-3 top-1/2 -translate-y-1/2"
              disabled={index === last}
              onClick={() => setIndex((value) => Math.min(last, value + 1))}
            />
          </>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-caption-1-medium text-text-secondary">
          {current.name}
        </p>
        <div className="flex items-center gap-1.5">
          {items.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Ver evidencia ${itemIndex + 1}`}
              aria-current={itemIndex === index ? "true" : undefined}
              onClick={() => setIndex(itemIndex)}
              className={cx(
                "size-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                itemIndex === index
                  ? "bg-accent-600"
                  : "bg-background-tertiary-default",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
