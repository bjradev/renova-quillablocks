import type { Metadata } from "next";
import { InstitutionCampaignForm } from "@/components/institution/institution-campaign-form";

export const metadata: Metadata = {
  title: "Nueva campaña · Panel institucional · Renova",
  description: "Carga meta, presupuesto, entregables e hitos de pago.",
};

export default function NewInstitutionCampaignPage() {
  return <InstitutionCampaignForm />;
}
