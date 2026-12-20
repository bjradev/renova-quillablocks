import { DetailItem } from "@/components/admin/detail-item";
import { KYC_STATUS } from "@/components/admin/seal-application-item";
import { Chip } from "@/components/base/badges/chip";
import type { AdminInstitutionProfile, SealApplication } from "@/lib/admin-api";
import { getDocumentTypeLabel } from "@/lib/schemas/responsible-schema";

export function InstitutionOrganizationPanel({
  profile,
  responsible,
}: {
  profile: AdminInstitutionProfile;
  responsible: SealApplication["responsible"];
}) {
  const kyc = responsible ? KYC_STATUS[responsible.kycStatus] : null;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-caption-1-medium text-text-secondary">
              Responsable
            </p>
            <h2 className="text-title-2-medium text-text-primary">
              {responsible?.name ?? "Sin responsable"}
            </h2>
          </div>
          {kyc ? (
            <Chip variant="caption" color={kyc.color}>
              {kyc.label}
            </Chip>
          ) : (
            <Chip variant="caption" color="orange">
              Sin responsable
            </Chip>
          )}
        </div>
        {responsible ? (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailItem
              label={getDocumentTypeLabel(responsible.documentType)}
              value={responsible.documentNumber}
            />
            <DetailItem
              label="Dirección"
              value={`${responsible.address}, ${responsible.location}`}
            />
          </dl>
        ) : null}
      </section>

      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <h2 className="text-headline-semibold text-text-primary">
          Contacto de la organización
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Correo" value={profile.contactEmail} />
          <DetailItem label="Teléfono" value={profile.phoneNumber} />
          {profile.instagram ? (
            <DetailItem label="Instagram" value={profile.instagram} />
          ) : null}
          {profile.website ? (
            <DetailItem label="Sitio web" value={profile.website} />
          ) : null}
        </dl>
      </section>
    </div>
  );
}
