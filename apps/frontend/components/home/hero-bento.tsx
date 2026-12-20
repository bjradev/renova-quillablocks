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
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { CopAmount } from "@/components/institution/cop-amount";
import { usePlatformStats } from "@/hooks/use-campaigns";

export function HeroBento() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const stats = usePlatformStats();
  const metrics = [
    {
      label: "Donado a campañas",
      value: stats ? <CopAmount amount={stats.raisedCop} /> : "—",
      detail: "Cada aporte confirmado en la red Stellar",
      icon: RiEarthLine,
    },
    {
      label: "Personas que han donado",
      value: stats ? stats.donorsCount.toLocaleString("es-CO") : "—",
      detail: "Comunidad respaldando causas reales",
      icon: RiHeart3Line,
    },
    {
      label: "Organizaciones con Sello Renova",
      value: stats ? stats.sealedInstitutions.toLocaleString("es-CO") : "—",
      detail: "Formadas y verificadas por Renova",
      icon: RiShieldCheckLine,
    },
  ];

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
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {metrics.map((metric) => {
          const Icon = metric.icon;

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
                  {metric.value}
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
