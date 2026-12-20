import type { Metadata } from "next";
import { InstitutionCampaignForm } from "@/components/institution/institution-campaign-form";

export const metadata: Metadata = {
  title: "Nueva campaña · Panel organizacional · Renova",
  description:
    "Cuenta el proyecto, explica el dinero, sube los documentos y envíalo a revisión.",
};

export default async function NewInstitutionCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ draft?: string }>;
}) {
  const { draft } = await searchParams;
  return <InstitutionCampaignForm draftId={draft} />;
}
