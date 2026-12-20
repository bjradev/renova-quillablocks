"use client";

import { useEffect, useRef, useState } from "react";
import {
  RiArrowDownLine,
  RiEarthLine,
  RiHeart3Line,
  RiPauseLine,
  RiPlayLine,
  RiShieldCheckLine,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { CopAmount } from "@/components/institution/cop-amount";
import { PLATFORM_IMPACT_METRICS } from "@/lib/campaign-seed";

const DONOR_AVATARS = [
  { initials: "M", color: "lime" as const },
  { initials: "J", color: "blue" as const },
  { initials: "A", color: "pink" as const },
  { initials: "S", color: "neutral" as const },
];

export function HeroBento() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      video.pause();
      return;
    }

    void video.play().catch(() => {
      setIsPaused(true);
    });
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      void video.play();
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <section id="inicio" aria-labelledby="hero-heading" className="flex flex-col gap-4 sm:gap-5">
      <div className="relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-background-secondary-default shadow-card sm:min-h-[500px]">
        <video
          ref={videoRef}
          src="/video-hero-compress.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPause={() => setIsPaused(true)}
          onPlay={() => setIsPaused(false)}
          className="absolute inset-0 size-full object-cover"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30"
        />

        <div className="relative z-10 flex flex-col gap-6 p-5 pt-16 sm:p-8 sm:pt-20">
          <div className="flex max-w-2xl flex-col gap-3">
            <h1
              id="hero-heading"
              className="text-display-2-semibold text-balance text-text-white"
            >
              Tu donación hoy devuelve vida a los ecosistemas que nos sostienen
            </h1>
            <p className="max-w-xl text-headline-regular text-text-white/85">
              Manglares que vuelven a respirar, páramos que cuidan nuestra agua y ríos
              libres de plástico. Cada campaña cuenta con{" "}
              <span className="text-headline-semibold text-text-white">Sello Renova</span>{" "}
              para que tu ayuda transforme territorios reales.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="#campanas" variant="primary" trailingIcon={RiArrowDownLine}>
                Explorar campañas
              </ButtonLink>
            </div>

            <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-border-button-default bg-background-primary-default/90 px-3.5 py-2.5 backdrop-blur-md">
              <div className="flex -space-x-2">
                {DONOR_AVATARS.map((donor) => (
                  <Avatar
                    key={donor.initials}
                    size="sm"
                    color={donor.color}
                    initials={donor.initials}
                    className="ring-2 ring-background-primary-default"
                  />
                ))}
              </div>
              <div className="flex flex-col">
                <span className="text-body-semibold text-text-primary tabular-nums">
                  +2,200 donantes
                </span>
                <span className="text-caption-1-regular text-text-secondary">
                  respaldando causas con Sello Renova
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {PLATFORM_IMPACT_METRICS.map((metric, index) => {
          const Icon =
            index === 0 ? RiEarthLine : index === 1 ? RiHeart3Line : RiShieldCheckLine;

          return (
            <div
              key={metric.label}
              className="flex items-center justify-between gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-caption-1-medium text-text-secondary">
                  {metric.label}
                </span>
                <span className="text-title-1-semibold text-text-primary tabular-nums">
                  {"amountCop" in metric ? (
                    <CopAmount amount={metric.amountCop} />
                  ) : (
                    metric.value
                  )}
                </span>
                <span className="text-caption-1-regular text-text-tertiary">
                  {metric.detail}
                </span>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-background-secondary-default text-accent-600">
                <Icon className="size-5" aria-hidden />
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
