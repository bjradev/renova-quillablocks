"use client";

import {
  RiArrowRightLine,
  RiCheckboxCircleLine,
  RiGraduationCapLine,
  RiShieldCheckLine,
  RiUploadCloud2Line,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";

const PROCESS_STEPS = [
  {
    number: "01",
    badge: "Acompañamiento inicial",
    title: "Capacitación con el equipo de Renova",
    description:
      "Te acompañamos en sesiones guiadas para estructurar tu causa ambiental, definir metas medibles, buenas prácticas de transparencia y cómo comunicar el impacto real a los donantes.",
    highlights: [
      "Diseño de campañas ambientales con metas claras",
      "Guía de evidencias e informes de avance",
      "Acompañamiento cercano antes de lanzar",
    ],
    Icon: RiGraduationCapLine,
  },
  {
    number: "02",
    badge: "Verificación oficial",
    title: "Proceso de verificación “Sello Renova”",
    description:
      "Nuestro equipo valida la documentación legal de la institución, su trayectoria en el sector medio ambiente y la trazabilidad del uso de fondos para otorgarte el Sello Renova.",
    highlights: [
      "Revisión de personería jurídica y equipo responsable",
      "Validación técnica del alcance ecológico",
      "Entrega de insignia pública Sello Renova",
    ],
    Icon: RiShieldCheckLine,
  },
  {
    number: "03",
    badge: "Publicación habilitada",
    title: "Carga y gestión de tus campañas",
    description:
      "Con el Sello Renova activo, tu cuenta queda habilitada para subir campañas ambientales, actualizar avances con la comunidad y recibir donaciones desde la página inicial.",
    highlights: [
      "Publicación directa en el catálogo principal",
      "Seguimiento en tiempo real de recaudación",
      "Actualizaciones periódicas para fidelizar donantes",
    ],
    Icon: RiUploadCloud2Line,
  },
] as const;

const REQUIREMENTS = [
  "Ser una fundación, ONG, corporación o entidad con enfoque comprobable en medio ambiente.",
  "Contar con documentación legal vigente y representantes verificables.",
  "Comprometerse con la capacitación inicial y la rendición de cuentas por campaña.",
  "Presentar proyectos con impacto ecológico medible y ubicación clara.",
] as const;

export interface InstitutionsProcessBentoProps {
  onOpenAuth: (mode: "login" | "register") => void;
}

export function InstitutionsProcessBento({
  onOpenAuth,
}: InstitutionsProcessBentoProps) {
  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section aria-labelledby="process-heading" className="flex flex-col gap-4 sm:gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="process-heading" className="text-title-1-semibold text-text-primary">
            Cómo funciona el camino hacia tu primera campaña
          </h2>
          <p className="max-w-2xl text-body-regular text-text-secondary">
            Tres etapas claras diseñadas para acompañar a tu institución y garantizar a los
            donantes que cada proyecto ambiental es legítimo y verificable.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
          {PROCESS_STEPS.map(({ number, badge, title, description, highlights, Icon }) => (
            <li
              key={number}
              className="flex flex-col justify-between gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-button-ghost-background text-button-ghost-foreground">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="flex items-center gap-2">
                    <Chip variant="caption" color="soft">
                      {badge}
                    </Chip>
                    <span className="text-title-3-semibold text-text-tertiary tabular-nums">
                      {number}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="text-title-3-semibold text-text-primary">{title}</h3>
                  <p className="text-body-regular text-text-secondary">{description}</p>
                </div>
              </div>

              <ul className="flex flex-col gap-2 border-t border-separator-border pt-4">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-caption-1-medium text-text-secondary"
                  >
                    <RiCheckboxCircleLine
                      className="mt-0.5 size-4 shrink-0 text-accent-600"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="requirements-heading"
        className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12"
      >
        <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card sm:p-8 lg:col-span-7">
          <div className="flex flex-col gap-1">
            <h2 id="requirements-heading" className="text-title-2-semibold text-text-primary">
              Qué necesitas para iniciar el proceso
            </h2>
            <p className="text-body-regular text-text-secondary">
              Mantenemos criterios transparentes para cuidar la confianza de toda la comunidad.
            </p>
          </div>

          <ul className="flex flex-col gap-3">
            {REQUIREMENTS.map((requirement) => (
              <li
                key={requirement}
                className="flex items-start gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-3.5 text-body-regular text-text-primary"
              >
                <RiCheckboxCircleLine
                  className="mt-0.5 size-5 shrink-0 text-accent-600"
                  aria-hidden
                />
                <span>{requirement}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-border-button-default bg-background-secondary-default p-6 shadow-card sm:p-8 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <Chip variant="caption" color="lime" className="w-fit">
              Convocatoria abierta
            </Chip>
            <h2 className="text-title-1-semibold text-text-primary">
              ¿Listos para obtener el Sello Renova?
            </h2>
            <p className="text-body-regular text-text-secondary">
              Crea la cuenta de tu institución hoy. Coordinaremos tu capacitación inicial y
              te guiaremos paso a paso hasta publicar tu primera campaña ambiental.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
            <Button
              variant="primary"
              trailingIcon={RiArrowRightLine}
              onClick={() => onOpenAuth("register")}
              className="w-full"
            >
              Crear cuenta de institución
            </Button>
            <Button
              variant="secondary"
              onClick={() => onOpenAuth("login")}
              className="w-full"
            >
              Iniciar sesión en mi cuenta
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
