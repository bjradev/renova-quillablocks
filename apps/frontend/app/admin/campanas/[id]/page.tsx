import type { Metadata } from "next";
import { CampaignReviewDetail } from "@/components/admin/campaign-review-detail";

export const metadata: Metadata = {
  title: "Revisar campaña · Equipo Renova",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CampaignReviewDetail id={id} />;
}
