import type { Campaign } from "@/lib/campaigns";

/** 1 punto por cada $1.000 COP recaudados en campañas. */
export const COP_PER_POINT = 1_000;

export type AffiliateCategory = "trazabilidad" | "campo" | "formacion";

export interface AffiliateProduct {
  id: string;
  name: string;
  partner: string;
  description: string;
  pointsCost: number;
  category: AffiliateCategory;
}

export const AFFILIATE_CATEGORY_LABEL: Record<AffiliateCategory, string> = {
  trazabilidad: "Trazabilidad",
  campo: "Campo",
  formacion: "Formación",
};

export interface PointsRedemption {
  id: string;
  institutionId: string;
  productId: string;
  productName: string;
  partner: string;
  points: number;
  createdAt: string;
}

export const AFFILIATE_PRODUCTS: AffiliateProduct[] = [
  {
    id: "informe-trazabilidad",
    name: "Informe de trazabilidad",
    partner: "Aliado Trazo",
    description: "Informe de evidencias y uso de fondos para rendir cuentas.",
    pointsCost: 8_000,
    category: "trazabilidad",
  },
  {
    id: "kit-monitoreo",
    name: "Kit de monitoreo de campo",
    partner: "Aliado Campo Vivo",
    description: "GPS, fichas y sensores básicos para brigadas de restauración.",
    pointsCost: 15_000,
    category: "campo",
  },
  {
    id: "mentoria-marketing",
    name: "Mentoría de marketing digital",
    partner: "Aliado Aula Renova",
    description: "Sesión para presentar la causa y convocar más donantes.",
    pointsCost: 18_000,
    category: "formacion",
  },
  {
    id: "taller-formulacion",
    name: "Taller de formulación de proyectos",
    partner: "Aliado Aula Renova",
    description: "Acompañamiento para meta, presupuesto e hitos de pago.",
    pointsCost: 20_000,
    category: "formacion",
  },
  {
    id: "pack-plantulas",
    name: "Pack de plántulas nativas",
    partner: "Aliado Semilla",
    description: "Lote de plántulas para vivero o jornada de siembra.",
    pointsCost: 25_000,
    category: "campo",
  },
  {
    id: "camaras-trampa",
    name: "Cámaras trampa",
    partner: "Aliado Campo Vivo",
    description: "Dos cámaras para seguimiento de fauna en el área de la campaña.",
    pointsCost: 40_000,
    category: "campo",
  },
];

export function pointsFromRaisedCop(raisedCop: number): number {
  if (raisedCop <= 0) return 0;
  return Math.floor(raisedCop / COP_PER_POINT);
}

export function formatPoints(points: number): string {
  return `${points.toLocaleString("es-CO")} pts`;
}

export function getAffiliateProduct(productId: string): AffiliateProduct | undefined {
  return AFFILIATE_PRODUCTS.find((product) => product.id === productId);
}

export function summarizeInstitutionPoints(
  campaigns: Campaign[],
  redemptions: PointsRedemption[],
) {
  const earned = campaigns.reduce(
    (sum, campaign) => sum + pointsFromRaisedCop(campaign.raisedCop),
    0,
  );
  const spent = redemptions.reduce((sum, redemption) => sum + redemption.points, 0);

  return {
    earned,
    spent,
    balance: earned - spent,
  };
}
