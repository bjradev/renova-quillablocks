import type { Metadata } from "next";
import { InstitutionCampaigns } from "@/components/institution/institution-campaigns";

export const metadata: Metadata = {
  title: "Campañas · Panel organizacional · Renova",
  description: "Gestión de campañas ambientales de tu organización.",
};

export default function InstitutionCampaignsPage() {
  return <InstitutionCampaigns />;
}
