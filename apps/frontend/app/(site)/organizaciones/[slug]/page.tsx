import type { Metadata } from "next";
import { InstitutionProfilePage } from "@/components/institutions/institution-profile-page";
import { fetchInstitutionProfile } from "@/lib/institution-profile";

export async function generateMetadata({
  params,
}: PageProps<"/organizaciones/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const profile = await fetchInstitutionProfile(slug).catch(() => null);
  if (!profile) return { title: "Organización · Renova" };
  return {
    title: `${profile.name} · Renova`,
    description: `Campañas, recaudo y evidencia de ${profile.name} en Renova.`,
  };
}

export default async function Page({
  params,
}: PageProps<"/organizaciones/[slug]">) {
  const { slug } = await params;
  return <InstitutionProfilePage slug={slug} />;
}
