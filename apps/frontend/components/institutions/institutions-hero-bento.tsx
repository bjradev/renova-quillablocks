import {
  RiBuilding2Line,
  RiCheckDoubleLine,
  RiLoginBoxLine,
  RiShieldCheckLine,
} from "@remixicon/react";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";

export function InstitutionsHeroBento() {
  return (
    <section aria-labelledby="institutions-hero-heading" className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
      <div className="flex min-w-0 flex-col justify-between gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card sm:p-8 lg:col-span-8">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-button-default bg-background-secondary-default px-3 py-1 text-caption-1-semibold text-text-primary">
              <StatusDot color="green" />
              Alianza organizacional Renova
            </span>
            <Chip variant="caption" color="lime">
              Sello Renova
            </Chip>
          </div>

          <h1
            id="institutions-hero-heading"
            className="text-display-4-semibold text-balance text-text-primary sm:text-display-3-semibold"
          >
            Acompañamos a tu organización para impulsar campañas ambientales de alto impacto
          </h1>

          <p className="max-w-2xl text-headline-regular text-text-secondary">
            En Renova no solo abrimos un espacio de donaciones: te capacitamos desde el
            primer paso, validamos tu trayectoria con el{" "}
            <span className="text-headline-medium text-text-primary">Sello Renova</span>{" "}
            y habilitamos tu cuenta para publicar campañas frente a miles de donantes.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
          <ButtonLink
            href="/registro"
            variant="primary"
            leadingIcon={RiBuilding2Line}
            className="w-full sm:w-auto"
          >
            Postular mi organización
          </ButtonLink>
          <ButtonLink
            href="/iniciar-sesion"
            variant="secondary"
            leadingIcon={RiLoginBoxLine}
            className="w-full sm:w-auto"
          >
            Ya tengo cuenta
          </ButtonLink>
        </div>
      </div>

      <aside className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border border-border-button-default bg-background-secondary-default p-5 shadow-card sm:p-6 lg:col-span-4">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default p-2 shadow-2xs">
              <RenovaLogo variant="mark" size="sm" />
            </span>
            <Chip variant="caption" color="soft">
              Respaldo oficial
            </Chip>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <h2 className="text-title-2-semibold text-text-primary">¿Qué es el Sello Renova?</h2>
            <p className="text-body-regular text-text-secondary">
              Es la distinción que acredita que tu organización completó la capacitación
              de Renova y superó nuestra verificación ambiental y documental.
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
          <div className="flex min-w-0 items-start gap-2 text-body-medium text-text-primary">
            <RiShieldCheckLine className="mt-0.5 size-4 shrink-0 text-accent-600" aria-hidden />
            <span className="min-w-0">Visibilidad directa en la página inicial</span>
          </div>
          <div className="flex min-w-0 items-start gap-2 text-body-medium text-text-primary">
            <RiCheckDoubleLine className="mt-0.5 size-4 shrink-0 text-accent-600" aria-hidden />
            <span className="min-w-0">Confianza inmediata para cada donante</span>
          </div>
        </div>
      </aside>
    </section>
  );
}
