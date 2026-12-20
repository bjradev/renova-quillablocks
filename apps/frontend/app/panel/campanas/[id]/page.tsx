import type { Metadata } from "next";
import { InstitutionCampaignDetail } from "@/components/institution/institution-campaign-detail";

export const metadata: Metadata = {
  title: "Detalle de campaña · Panel organizacional · Renova",
  description: "Seguimiento, hitos de pago y evidencia de la campaña.",
};

export default async function InstitutionCampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InstitutionCampaignDetail campaignId={id} />;
}
