"use client";

import type { ReactNode } from "react";
import { RiCopperCoinLine, RiHandCoinLine } from "@remixicon/react";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { PageBones } from "@/components/loading/page-bones";
import { InstitutionAffiliateProductCard } from "@/components/institution/institution-affiliate-product-card";
import type { AffiliateProduct } from "@/lib/institution-points";

const FIXTURE_PRODUCTS: AffiliateProduct[] = [1, 2, 3].map((index) => ({
  id: `producto-${index}`,
  name: "Informe de trazabilidad",
  partner: "Aliado Renova",
  description: "Informe de evidencias y uso de fondos para rendir cuentas.",
  pointsCost: 8_000,
  category: "trazabilidad",
}));

const FIXTURE_STATS: Stat[] = [
  {
    icon: RiCopperCoinLine,
    label: "Saldo disponible",
    value: "0 pts",
    delta: "",
    deltaColor: "neutral",
  },
  {
    icon: RiHandCoinLine,
    label: "Ganados en campañas",
    value: "0 pts",
    delta: "",
    deltaColor: "neutral",
  },
];

function PanelPointsFixture() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Tienda de puntos</h1>
        <p className="text-body-regular text-text-secondary">
          Canjea puntos generados por tus campañas con aliados de Renova.
        </p>
      </div>
      <StatCards stats={FIXTURE_STATS} columns={2} />
      <ul className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
        {FIXTURE_PRODUCTS.map((product) => (
          <InstitutionAffiliateProductCard
            key={product.id}
            product={product}
            balance={0}
            onRedeem={() => {}}
          />
        ))}
      </ul>
    </div>
  );
}

function PanelPointsFallback() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-28 rounded-3xl bg-background-secondary-default" />
        <div className="h-28 rounded-3xl bg-background-secondary-default" />
      </div>
      <div className="h-64 rounded-3xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelPointsLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-points"
      loading={loading}
      fixture={<PanelPointsFixture />}
      fallback={<PanelPointsFallback />}
    >
      {children}
    </PageBones>
  );
}
