import type { Metadata } from "next";
import { SealDetail } from "@/components/admin/seal-detail";

export const metadata: Metadata = {
  title: "Revisar sello · Equipo Renova",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SealDetail id={id} />;
}
