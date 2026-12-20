"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  RiCheckboxCircleFill,
  RiCloseCircleLine,
  RiExternalLinkLine,
  RiFileCheckLine,
  RiGroupLine,
  RiHandCoinLine,
  RiMoneyDollarCircleLine,
} from "@remixicon/react";
import {
  StatCards,
  type Stat,
} from "@/components/application/dashboard/stat-cards";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { CampaignDetailModal } from "@/components/home/campaign-detail-modal";
import { CopAmount } from "@/components/institution/cop-amount";
import { InstitutionNotice } from "@/components/institutions/institution-notice";
import { InstitutionPublicCampaignsTable } from "@/components/institutions/institution-public-campaigns-table";
import { type Campaign } from "@/lib/campaigns";
import {
  summarizeDeliverables,
  type InstitutionProfile as Profile,
} from "@/lib/institution-profile";
import { formatWalletMovementDate } from "@/lib/institution-wallet";
import { getInitials } from "@/lib/session";

const linkClass =
  "inline-flex items-center gap-1 rounded-sm text-body-medium text-accent-600 underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring";

/** Solo se enlaza una dirección web real: el texto lo escribió la organización. */
function getWebsiteUrl(website: string | null): string | null {
  if (!website) return null;
  try {
    const url = new URL(
      /^https?:\/\//i.test(website) ? website : `https://${website}`,
    );
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function getInstagramUrl(instagram: string | null): string | null {
  const user = instagram?.replace(/^@/, "");
  return user && /^[\w.]+$/.test(user)
    ? `https://www.instagram.com/${user}`
    : null;
}

function TrustFact({ met, label }: { met: boolean; label: string }) {
  const Icon = met ? RiCheckboxCircleFill : RiCloseCircleLine;
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full bg-background-secondary-default px-3 py-1.5">
      <Icon
        className={
          met
            ? "size-4 shrink-0 text-accent-600"
            : "size-4 shrink-0 text-foreground-icon-tertiary"
        }
        aria-hidden
      />
      <span className="text-caption-1-medium text-text-primary">{label}</span>
    </li>
  );
}

/**
 * Lo que un donante necesita para decidir: sello, cifras, comprobaciones y campañas.
 * En el panel del equipo solo quedan el encabezado y las cifras.
 */
export function InstitutionProfile({
  profile,
  notices,
  compact = false,
}: {
  profile: Profile;
  /** Reemplaza los avisos públicos cuando hay más que contar. */
  notices?: ReactNode;
  /** Oculta la confianza pública y el historial de campañas. */
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<Campaign | null>(null);
  const { campaigns } = profile;
  const deliverables = summarizeDeliverables(campaigns);
  const raised = campaigns.reduce((sum, item) => sum + item.raisedCop, 0);
  const completed = campaigns.filter(
    (item) => item.status === "completed",
  ).length;
  const website = getWebsiteUrl(profile.website);
  const instagram = getInstagramUrl(profile.instagram);
  const strengthened = profile.financePassed && profile.trainingCompleted;
  const evidenceMet =
    deliverables.paid > 0 && deliverables.proven === deliverables.paid;

  const stats: Stat[] = [
    {
      icon: RiMoneyDollarCircleLine,
      label: "Recaudado",
      value: <CopAmount amount={raised} />,
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiHandCoinLine,
      label: "Recibido por entregables",
      value: <CopAmount amount={deliverables.releasedCop} />,
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiFileCheckLine,
      label: "Campañas completadas",
      value: `${completed} de ${campaigns.length}`,
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiGroupLine,
      label: "Donantes",
      value: profile.donorsCount.toLocaleString("es-CO"),
      delta: "",
      deltaColor: "neutral",
    },
  ];

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar
          size="lg"
          color={profile.avatarColor}
          initials={getInitials(profile.name)}
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-title-1-medium text-text-primary">
              {profile.name}
            </h1>
            <Chip
              variant="caption"
              color={profile.sealIssuedAt ? "lime" : "gray"}
            >
              {profile.sealIssuedAt ? "Sello Renova vigente" : "Sin sello"}
            </Chip>
            {profile.suspendedAt ? (
              <Chip variant="caption" color="rose">
                Suspendida
              </Chip>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-body-regular text-text-secondary">
              En Renova desde el {formatWalletMovementDate(profile.createdAt)}
            </span>
            {profile.sealIssuedAt ? (
              <span className="text-body-regular text-text-secondary">
                Sello desde el {formatWalletMovementDate(profile.sealIssuedAt)}
              </span>
            ) : null}
            {website ? (
              <Link
                href={website}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Sitio web
                <RiExternalLinkLine className="size-3.5" aria-hidden />
              </Link>
            ) : null}
            {instagram ? (
              <Link
                href={instagram}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Instagram
                <RiExternalLinkLine className="size-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      {notices ?? (
        <>
          {profile.suspendedAt ? (
            <InstitutionNotice>
              Renova suspendió temporalmente a esta organización el{" "}
              {formatWalletMovementDate(profile.suspendedAt)}.
            </InstitutionNotice>
          ) : null}
          {profile.sealRevokedAt ? (
            <InstitutionNotice>
              Renova le retiró el sello el{" "}
              {formatWalletMovementDate(profile.sealRevokedAt)}. No puede crear
              campañas nuevas.
            </InstitutionNotice>
          ) : null}
        </>
      )}

      <StatCards stats={stats} />

      {compact ? null : (
        <>
          <ul className="flex flex-wrap gap-2">
            <TrustFact
              met={profile.identityVerified}
              label={
                profile.identityVerified
                  ? "Identidad verificada"
                  : "Identidad sin verificar"
              }
            />
            <TrustFact
              met={strengthened}
              label={
                strengthened
                  ? "Fortalecimiento completo"
                  : "Fortalecimiento pendiente"
              }
            />
            <TrustFact
              met={evidenceMet}
              label={
                deliverables.paid > 0
                  ? `${deliverables.proven} de ${deliverables.paid} pagos con evidencia`
                  : "Sin pagos todavía"
              }
            />
          </ul>

          {profile.renovaCop > 0 ? (
            <p className="text-body-regular text-text-primary">
              Renova también donó <CopAmount amount={profile.renovaCop} /> a sus
              campañas.{" "}
              <Link href="/renova" className={linkClass}>
                Ver los aportes de Renova
              </Link>
            </p>
          ) : null}

          <InstitutionPublicCampaignsTable
            campaigns={campaigns}
            onOpen={setSelected}
          />

          <CampaignDetailModal
            campaign={selected}
            onClose={() => setSelected(null)}
          />
        </>
      )}
    </>
  );
}
