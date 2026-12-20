import type { Metadata } from "next";
import { CampaignsPageClient } from "@/components/campaigns/campaigns-page-client";

export const metadata: Metadata = {
  title: "Campañas · Renova",
  description:
    "Explora campañas ambientales aprobadas por Renova, filtra por estado o ubicación y dona a las que están activas.",
};

export default function CampaignsPage() {
  return <CampaignsPageClient />;
}
