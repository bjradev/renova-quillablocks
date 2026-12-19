import type { Metadata } from "next";
import { InstitutionCampaigns } from "@/components/institution/institution-campaigns";

export const metadata: Metadata = {
  title: "Campañas · Panel institucional · Renova",
  description: "Gestión de campañas ambientales de tu institución.",
};

export default function InstitutionCampaignsPage() {
  return <InstitutionCampaigns />;
}
