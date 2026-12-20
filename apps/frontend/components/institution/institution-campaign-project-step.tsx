"use client";

import { useState } from "react";
import { parseDate, type CalendarDate } from "@internationalized/date";
import { Button } from "@/components/base/buttons/button";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { Input } from "@/components/base/input/input";
import { Label } from "@/components/base/input/label";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { InstitutionCampaignFileUpload } from "@/components/institution/institution-campaign-file-upload";
import { fileToCampaignImage } from "@/lib/campaign-image";
import type { CampaignDraft } from "@/lib/campaigns";
import { COLOMBIA_DEPARTMENTS } from "@/lib/colombia-departments";

const PHOTO_EXTENSIONS = ["jpg", "jpeg", "png"] as const;

function toIsoDate(date: CalendarDate) {
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

export function InstitutionCampaignProjectStep({
  draft,
  onChange,
}: {
  draft: CampaignDraft;
  onChange: <K extends keyof CampaignDraft>(
    key: K,
    value: CampaignDraft[K],
  ) => void;
}) {
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoPending, setPhotoPending] = useState(false);

  async function handlePhoto(file: File) {
    setPhotoPending(true);
    setPhotoError(null);
    try {
      onChange("imageUrl", await fileToCampaignImage(file));
    } catch {
      setPhotoError("No se pudo leer esa foto. Prueba con otra imagen JPG o PNG.");
    } finally {
      setPhotoPending(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <Input
        label="Nombre del proyecto"
        hint="Un título corto que cualquier persona pueda entender."
        placeholder="Ej. Siembra de manglar en la ciénaga"
        isRequired
        value={draft.title}
        onChange={(value) => onChange("title", value)}
      />
      <Textarea
        label="Qué hace la organización y este proyecto"
        hint="Explica el problema, qué van a hacer y a quién ayuda. No hace falta usar palabras técnicas."
        placeholder="Ej. Vamos a sembrar mangle con las familias de la zona para recuperar la orilla."
        isRequired
        rows={5}
        value={draft.summary}
        onChange={(value) => onChange("summary", value)}
      />
      <div className="flex flex-col gap-1">
        <Select
          label="Departamento"
          placeholder="Elige el departamento"
          isRequired
          selectedKey={draft.department || null}
          onSelectionChange={(key) => {
            if (key != null) onChange("department", String(key));
          }}
          className="w-full"
        >
          {COLOMBIA_DEPARTMENTS.map((department) => (
            <SelectItem key={department} id={department}>
              {department}
            </SelectItem>
          ))}
        </Select>
        <p className="pt-px text-caption-1-medium text-text-secondary">
          El departamento de Colombia donde ocurre el trabajo.
        </p>
      </div>
      <Input
        label="Sector, barrio o vereda"
        hint="La zona concreta dentro del municipio."
        placeholder="Ej. Vereda Nueva Venecia"
        isRequired
        value={draft.sector}
        onChange={(value) => onChange("sector", value)}
      />
      <Input
        label="Dirección"
        hint="Calle, finca o un punto de referencia que cualquiera pueda encontrar."
        placeholder="Ej. Frente al muelle comunitario, vía a la ciénaga"
        isRequired
        value={draft.address}
        onChange={(value) => onChange("address", value)}
      />
      <div className="flex flex-col gap-1">
        <Label>Fecha de la actividad</Label>
        <div className="flex flex-wrap items-center gap-2">
          <DirectionProvider locale="es">
            <DatePicker
              aria-label="Fecha de la actividad"
              emptyLabel="Elige una fecha"
              cancelLabel="Cancelar"
              applyLabel="Aplicar"
              chipLabel="Fecha"
              value={draft.activityDate ? parseDate(draft.activityDate) : null}
              onChange={(next) =>
                onChange("activityDate", next ? toIsoDate(next) : "")
              }
            />
          </DirectionProvider>
          {draft.activityDate ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange("activityDate", "")}
            >
              Quitar fecha
            </Button>
          ) : null}
        </div>
        <p className="pt-px text-caption-1-medium text-text-secondary">
          Opcional. Si ya saben cuándo esperan hacer el trabajo.
        </p>
      </div>
      <Input
        label="Cambio que esperan lograr"
        hint="Por ejemplo: 40 hectáreas de manglar restauradas."
        placeholder="Ej. 40 hectáreas de manglar restauradas"
        isRequired
        value={draft.impactHighlight}
        onChange={(value) => onChange("impactHighlight", value)}
      />
      <div className="flex flex-col gap-1">
        <Label>Foto del proyecto</Label>
        {draft.imageUrl ? (
          <div className="flex flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img
              src={draft.imageUrl}
              alt="Foto del proyecto"
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />
            <Button
              type="button"
              variant="secondary"
              className="w-fit"
              onClick={() => onChange("imageUrl", "")}
            >
              Quitar foto
            </Button>
          </div>
        ) : (
          <InstitutionCampaignFileUpload
            allowedExtensions={PHOTO_EXTENSIONS}
            dropLabel="Arrastra la foto o"
            selectLabel="elígela aquí"
            onUploadComplete={(file) => {
              void handlePhoto(file);
            }}
          />
        )}
        <p className="pt-px text-caption-1-medium text-text-secondary">
          {photoPending
            ? "Preparando la foto…"
            : "Opcional. Si la dejas vacía, usamos una imagen de ejemplo. JPG o PNG."}
        </p>
        {photoError ? (
          <p className="text-caption-1-medium text-text-error-primary" role="alert">
            {photoError}
          </p>
        ) : null}
      </div>
    </section>
  );
}
