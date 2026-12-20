import type { Metadata } from "next";
import { InstitutionDetail } from "@/components/admin/institution-detail";

export const metadata: Metadata = { title: "Organización · Equipo Renova" };

export default async function Page({
  params,
}: PageProps<"/admin/organizaciones/[id]">) {
  const { id } = await params;
  return <InstitutionDetail id={id} />;
}
