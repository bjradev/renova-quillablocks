import type { Metadata } from "next";
import { AdminOverviewPage } from "@/components/admin/admin-overview-page";

export const metadata: Metadata = { title: "Resumen · Equipo Renova" };

export default function Page() {
  return <AdminOverviewPage />;
}
