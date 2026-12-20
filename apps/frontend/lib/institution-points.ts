import type { PollarClient } from "@pollar/core";
import { getFromApi, postToApi } from "@/lib/api";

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

export interface InstitutionPointsSummary {
  earned: number;
  spent: number;
  balance: number;
  products: AffiliateProduct[];
  redemptions: PointsRedemption[];
}

export function fetchInstitutionPoints(client: PollarClient) {
  return getFromApi<InstitutionPointsSummary>(client, "/institution/points");
}

export function redeemProduct(client: PollarClient, productId: string) {
  return postToApi<InstitutionPointsSummary>(
    client,
    "/institution/points/redemptions",
    { productId },
  );
}

export function formatPoints(points: number): string {
  return `${points.toLocaleString("es-CO")} pts`;
}
