import type { Metadata } from "next";
import { InstitutionsPage } from "@/components/admin/institutions-page";
import type { InstitutionStatus } from "@/lib/admin-api";

export const metadata: Metadata = { title: "Organizaciones · Equipo Renova" };

const FILTERS = new Set<InstitutionStatus>([
  "pending",
  "in_review",
  "changes_requested",
  "rejected",
  "approved",
  "revoked",
]);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string }>;
}) {
  const { filtro } = await searchParams;
  const initialFilter =
    filtro && FILTERS.has(filtro as InstitutionStatus)
      ? (filtro as InstitutionStatus)
      : "all";
  return <InstitutionsPage initialFilter={initialFilter} />;
}
