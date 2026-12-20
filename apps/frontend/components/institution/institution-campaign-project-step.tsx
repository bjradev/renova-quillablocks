"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { FormSection } from "@/components/base/form/form-section";
import { LocationFields } from "@/components/base/form/location-fields";
import { HintText } from "@/components/base/input/hint-text";
import { Input } from "@/components/base/input/input";
import { Label } from "@/components/base/input/label";
import { Textarea } from "@/components/base/textarea/textarea";
import { InstitutionCampaignFileUpload } from "@/components/institution/institution-campaign-file-upload";
import { uploadCover } from "@/lib/campaign-api";
import { fileToCampaignImage } from "@/lib/campaign-image";
import type { CampaignDraft } from "@/lib/campaigns";

const PHOTO_EXTENSIONS = ["jpg", "jpeg", "png"] as const;

const LOCATION_KEYS = ["departmentCode", "municipalityCode", "address"] as const;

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
  const { getClient } = usePollar();
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoPending, setPhotoPending] = useState(false);

  async function handlePhoto(file: File) {
    setPhotoPending(true);
    setPhotoError(null);
    try {
      const image = await fileToCampaignImage(file);
      onChange("imageUrl", await uploadCover(getClient(), image));
    } catch (cause) {
      setPhotoError(
        cause instanceof Error
          ? cause.message
          : "No se pudo subir esa foto. Prueba con otra imagen JPG o PNG.",
      );
    } finally {
      setPhotoPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <FormSection
        title="Identidad del proyecto"
        description="Un nombre claro y una explicación directa ayudan a que los donantes confíen desde el primer vistazo."
      >
        <div className="flex flex-col gap-5">
          <Input
            label="Nombre del proyecto"
            hint="Un título corto, sin nombres de personas: queda escrito en la blockchain."
            placeholder="Ej. Siembra de manglar en la ciénaga"
            isRequired
            value={draft.title}
            onChange={(value) => onChange("title", value)}
          />
          <Textarea
            label="Qué van a hacer y a quién ayuda"
            hint="Explica el problema y las actividades. El dinero y los entregables van en los siguientes pasos."
            placeholder="Ej. Vamos a sembrar mangle con las familias de la zona para recuperar la orilla."
            isRequired
            rows={4}
            autoResize
            maxRows={8}
            value={draft.summary}
            onChange={(value) => onChange("summary", value)}
          />
        </div>
      </FormSection>

      <FormSection
        divided
        title="Ubicación"
        description="Dónde se hará el trabajo. Los donantes solo ven la ciudad y el departamento."
      >
        <LocationFields
          value={draft}
          addressHint="Incluye barrio o vereda. Solo la ven tu organización y Renova."
          onChange={(changes) => {
            for (const key of LOCATION_KEYS) {
              const value = changes[key];
              if (value !== undefined) onChange(key, value);
            }
          }}
        />
      </FormSection>

      <FormSection
        divided
        title="Portada"
        description="La foto que representará la campaña."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label optional>Foto del proyecto</Label>
            {draft.imageUrl ? (
              <div className="relative overflow-hidden rounded-2xl bg-background-secondary-default">
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                <img
                  src={draft.imageUrl}
                  alt="Foto del proyecto"
                  className="aspect-[16/9] max-h-64 w-full object-cover"
                />
                <div className="absolute right-3 top-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="small"
                    leadingIcon={RiDeleteBinLine}
                    onClick={() => onChange("imageUrl", "")}
                  >
                    Quitar foto
                  </Button>
                </div>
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
            <HintText>
              {photoPending
                ? "Preparando la foto…"
                : "Si la dejas vacía, usaremos una imagen de referencia. JPG o PNG."}
            </HintText>
            {photoError ? (
              <p
                className="text-caption-1-medium text-text-error-primary"
                role="alert"
              >
                {photoError}
              </p>
            ) : null}
          </div>
        </div>
      </FormSection>
    </div>
  );
}
