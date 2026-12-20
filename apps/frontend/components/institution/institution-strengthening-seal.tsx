"use client";

import { RiArrowRightLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { InstitutionSeal } from "@/components/institution/institution-seal";

export function InstitutionStrengtheningSeal({
  approved,
  sealSubmitted,
  completed,
  watchedCount,
  totalVideos,
  percent,
}: {
  approved: boolean;
  sealSubmitted: boolean;
  completed: boolean;
  watchedCount: number;
  totalVideos: number;
  percent: number;
}) {
  const title = approved
    ? "Tu organización ya cuenta con el Sello Renova"
    : sealSubmitted
      ? "Solicitud del Sello Renova en revisión"
      : completed
        ? "Ya puedes solicitar el Sello Renova"
        : "Completa la formación para obtener el Sello Renova";

  const description = approved
    ? "Puedes volver a ver los videos cuando quieras."
    : sealSubmitted
      ? "Renova está revisando tu organización. Te avisaremos cuando el sello quede activo."
      : completed
        ? "Viste los 10 videos. Completa los datos del responsable y envía la solicitud."
        : "El sello se habilita cuando ves todos los videos de esta ruta.";

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-background-secondary-default">
          <InstitutionSeal className="size-6" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="flex flex-wrap items-center gap-2 text-headline-semibold text-text-primary">
            <span>{title}</span>
            <InstitutionSeal />
          </h2>
          <p className="text-body-regular text-text-secondary">{description}</p>
        </div>
      </div>

      {approved ? null : (
        <div className="flex flex-col gap-2">
          <p className="text-caption-1-medium text-text-secondary">
            {watchedCount} de {totalVideos} videos vistos
          </p>
          <ProgressBar
            aria-label="Progreso hacia el Sello Renova"
            value={percent}
            maxValue={100}
          />
        </div>
      )}

      {completed && !approved && !sealSubmitted ? (
        <ButtonLink
          href="/panel/sello"
          className="w-fit"
          trailingIcon={RiArrowRightLine}
        >
          Solicitar el Sello Renova
        </ButtonLink>
      ) : null}
    </section>
  );
}
