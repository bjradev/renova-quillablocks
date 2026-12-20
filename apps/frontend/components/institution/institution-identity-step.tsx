"use client";

import { RiRefreshLine, RiShieldUserLine } from "@remixicon/react";
import type { ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { InstitutionSealStep } from "@/components/institution/institution-seal-step";
import { useKyc } from "@/hooks/use-kyc";
import type { KycStatus } from "@/lib/session";

const STATUS: Record<
  KycStatus,
  { label: string; color: ChipColor; description: string; action: string }
> = {
  none: {
    label: "Pendiente",
    color: "yellow",
    description:
      "Ten a la mano tu documento. La verificación se hace con Pollar y toma unos minutos.",
    action: "Verificar identidad",
  },
  pending: {
    label: "En proceso",
    color: "blue",
    description:
      "Tu verificación sigue en proceso. Si la dejaste a medias, puedes continuarla.",
    action: "Continuar verificación",
  },
  approved: {
    label: "Verificada",
    color: "lime",
    description: "Confirmamos la identidad del responsable.",
    action: "",
  },
  rejected: {
    label: "Rechazada",
    color: "rose",
    description:
      "No pudimos confirmar la identidad. Revisa que el documento se vea completo e inténtalo de nuevo.",
    action: "Intentar de nuevo",
  },
  expired: {
    label: "Vencida",
    color: "rose",
    description: "La verificación venció. Necesitas hacerla otra vez.",
    action: "Verificar de nuevo",
  },
};

export function InstitutionIdentityStep({
  hasProfile,
  required,
}: {
  hasProfile: boolean;
  required: boolean;
}) {
  const kyc = useKyc();
  const current = STATUS[kyc.status];
  const approved = kyc.status === "approved";

  const description = !hasProfile
    ? "Primero guarda los datos del responsable."
    : kyc.inReview && !approved
      ? "Una persona está revisando la verificación. Vuelve a consultar en un rato."
      : current.description;

  return (
    <InstitutionSealStep
      stepNumber={2}
      divided
      title={required ? "Verificación de identidad" : "Verificación de identidad (opcional)"}
      description={description}
      status={kyc.inReview && !approved ? "En revisión" : current.label}
      statusColor={kyc.inReview && !approved ? "blue" : current.color}
    >
      {!hasProfile || approved ? null : (
        <>
          {kyc.failed ? (
            <p className="text-body-regular text-text-error-primary" role="alert">
              No pudimos consultar la verificación. Inténtalo de nuevo.
            </p>
          ) : null}
          {kyc.available === false ? (
            <p className="text-body-regular text-text-secondary" role="status">
              Renova todavía no tiene activa la verificación de identidad. Tus
              datos quedaron guardados.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {kyc.available && !kyc.inReview ? (
              <Button leadingIcon={RiShieldUserLine} onClick={kyc.start}>
                {current.action}
              </Button>
            ) : null}
            <Button
              variant="secondary"
              leadingIcon={kyc.checking ? ButtonSpinner : RiRefreshLine}
              aria-busy={kyc.checking || undefined}
              onClick={() => {
                if (!kyc.checking) kyc.refresh();
              }}
            >
              {kyc.checking ? "Consultando" : "Actualizar estado"}
            </Button>
          </div>
        </>
      )}
    </InstitutionSealStep>
  );
}
