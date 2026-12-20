"use client";

import {
  RiEyeOffLine,
  RiFileCheckLine,
  RiHandCoinLine,
  RiMegaphoneLine,
  RiVerifiedBadgeLine,
} from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { useEvidence, useSealApplications } from "@/hooks/use-admin";
import { useReviewCampaigns } from "@/hooks/use-campaigns";
import {
  isCampaignPendingReview,
  isSealPending,
  type EvidenceReview,
} from "@/lib/admin-api";

/** Un pago que los donantes ven sin ninguna prueba de en qué se usó. */
function isPaidWithoutEvidence(item: EvidenceReview) {
  return (
    item.status === "released" && !item.files.some((file) => file.isPublic)
  );
}

/** Lo que espera una decisión de Renova, con lo que mueve dinero primero. */
export function AdminPending() {
  const evidence = useEvidence();
  const campaigns = useReviewCampaigns();
  const seals = useSealApplications();
  const hidden = evidence.data?.filter(isPaidWithoutEvidence) ?? [];
  const count = (status: EvidenceReview["status"]) =>
    evidence.data?.filter((item) => item.status === status).length ?? 0;

  if (!evidence.data || !campaigns.data || !seals.data) {
    // Si una cola falla, su propia página explica el error.
    return evidence.error || campaigns.error || seals.error ? null : (
      <div
        aria-busy
        className="h-full min-h-28 rounded-2xl bg-background-secondary-default"
      />
    );
  }

  const rows = [
    {
      icon: RiHandCoinLine,
      label: "Pagos aprobados por liberar",
      count: count("approved"),
      href: "/admin/evidencias",
    },
    {
      icon: RiFileCheckLine,
      label: "Evidencias por revisar",
      count: count("in_review"),
      href: "/admin/evidencias",
    },
    {
      icon: RiMegaphoneLine,
      label: "Campañas por aprobar",
      count: campaigns.data.filter(isCampaignPendingReview).length,
      href: "/admin/campanas",
    },
    {
      icon: RiVerifiedBadgeLine,
      label: "Solicitudes de sello",
      count: seals.data.filter(isSealPending).length,
      href: "/admin/organizaciones?filtro=in_review",
    },
    {
      icon: RiEyeOffLine,
      label: "Pagos sin evidencia visible para donantes",
      count: hidden.length,
      href: `/admin/evidencias/${hidden[0]?.id}`,
    },
  ].filter((row) => row.count > 0);

  return (
    <section className="flex h-full flex-col gap-3">
      <h2 className="text-title-2-medium text-text-primary">Por atender</h2>
      {rows.length === 0 ? (
        <p className="flex flex-1 items-center rounded-2xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
          Todo al día. No hay nada esperando a Renova.
        </p>
      ) : (
        <ul className="flex flex-1 flex-col divide-y divide-separator-border rounded-2xl border border-border-button-default bg-background-primary-default px-4">
          {rows.map(({ icon: Icon, label, count: total, href }) => (
            <li key={label} className="flex items-center gap-3 py-3">
              <Icon
                className="size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <span className="min-w-0 flex-1 text-body-medium text-text-primary">
                {label}
              </span>
              <span className="text-body-semibold text-text-primary tabular-nums">
                {total}
              </span>
              <ButtonLink
                href={href}
                variant="secondary"
                size="small"
                aria-label={`Revisar: ${label}`}
              >
                Revisar
              </ButtonLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
