"use client";

import {
  RiCopperCoinLine,
  RiExchangeLine,
  RiHandCoinLine,
} from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { InstitutionAffiliateStore } from "@/components/institution/institution-affiliate-store";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { InstitutionPointsEarnings } from "@/components/institution/institution-points-earnings";
import { InstitutionPointsHistory } from "@/components/institution/institution-points-history";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useInstitutionCampaigns } from "@/hooks/use-campaign-store";
import { useInstitutionRedemptions } from "@/hooks/use-points-store";
import {
  COP_PER_POINT,
  formatPoints,
  summarizeInstitutionPoints,
} from "@/lib/institution-points";
import { formatCurrencyCop } from "@/lib/campaigns";

export function InstitutionPoints() {
  const { account } = useInstitutionSession();
  const campaigns = useInstitutionCampaigns(account?.id ?? "");
  const redemptions = useInstitutionRedemptions(account?.id ?? "");
  if (!account) return null;

  const approved = account.status === "approved";
  const summary = summarizeInstitutionPoints(
    approved ? campaigns : [],
    approved ? redemptions : [],
  );
  const stats: Stat[] = [
    {
      icon: RiCopperCoinLine,
      label: "Disponibles",
      value: formatPoints(summary.balance),
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiHandCoinLine,
      label: "Generados",
      value: formatPoints(summary.earned),
      delta: "",
      deltaColor: "neutral",
    },
    {
      icon: RiExchangeLine,
      label: "Canjeados",
      value: formatPoints(summary.spent),
      delta: "",
      deltaColor: "neutral",
    },
  ];

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Puntos</h1>
        <p className="text-body-regular text-text-secondary">
          Cada {formatCurrencyCop(COP_PER_POINT)} recaudados en tus campañas
          suman 1 punto para canjear en la tienda de afiliados.
        </p>
      </div>

      {approved ? (
        <>
          <StatCards stats={stats} />

          <section className="flex flex-col gap-3">
            <h2 className="text-title-2-medium text-text-primary">
              Puntos por campaña
            </h2>
            <InstitutionPointsEarnings campaigns={campaigns} />
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-title-2-medium text-text-primary">
              Tienda de afiliados
            </h2>
            <InstitutionAffiliateStore
              institutionId={account.id}
              balance={summary.balance}
            />
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-title-2-medium text-text-primary">Canjes</h2>
            <InstitutionPointsHistory redemptions={redemptions} />
          </section>
        </>
      ) : (
        <InstitutionLockedNotice
          title="Puntos bloqueados"
          description="Cuando Renova apruebe tu institución y otorgue el Sello Renova, podrás generar puntos con tus campañas y canjearlos."
          href="/panel"
          action="Volver a la guía"
        />
      )}
    </div>
  );
}
