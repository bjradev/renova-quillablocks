"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { InstitutionResponsibleForm } from "@/components/institution/institution-responsible-form";
import { InstitutionSealStep } from "@/components/institution/institution-seal-step";
import { getDepartmentName } from "@/lib/colombia-departments";
import { getDocumentTypeLabel } from "@/lib/schemas/responsible-schema";
import type { PersonProfile } from "@/lib/session";

export function InstitutionResponsibleStep({
  profile,
  locked,
}: {
  profile: PersonProfile | null;
  /** Renova está revisando: los datos no se pueden cambiar. */
  locked: boolean;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <InstitutionSealStep
      stepNumber={1}
      title="Datos del responsable"
      description="La persona que responde por la organización ante Renova y los donantes."
      status={profile ? "Completo" : "Pendiente"}
      statusColor={profile ? "lime" : "yellow"}
    >
      {!profile || (editing && !locked) ? (
        <InstitutionResponsibleForm
          profile={profile}
          onSaved={() => setEditing(false)}
          onCancel={profile ? () => setEditing(false) : undefined}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl bg-background-secondary-default p-4 sm:grid-cols-2">
            {[
              ["Nombre", `${profile.firstName} ${profile.lastName}`],
              [
                getDocumentTypeLabel(profile.documentType),
                profile.documentNumber,
              ],
              ["Dirección", profile.address],
              [
                "Ubicación",
                `${profile.city}, ${getDepartmentName(profile.departmentCode)}`,
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-caption-1-regular text-text-secondary">
                  {label}
                </dt>
                <dd className="text-body-medium break-words text-text-primary">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {locked ? null : (
            <Button
              variant="secondary"
              size="small"
              className="w-fit"
              onClick={() => setEditing(true)}
            >
              Editar datos
            </Button>
          )}
        </div>
      )}
    </InstitutionSealStep>
  );
}
