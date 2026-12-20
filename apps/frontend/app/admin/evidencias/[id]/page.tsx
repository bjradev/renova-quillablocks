import type { Metadata } from "next";
import { EvidenceDetail } from "@/components/admin/evidence-detail";

export const metadata: Metadata = {
  title: "Revisar evidencia · Equipo Renova",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EvidenceDetail id={id} />;
}
