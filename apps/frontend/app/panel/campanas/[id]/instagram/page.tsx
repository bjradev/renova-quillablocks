import type { Metadata } from "next";
import { InstagramPublishPage } from "@/components/institution/instagram-publish-page";

export const metadata: Metadata = {
  title: "Publicar en Instagram · Panel organizacional · Renova",
};

export default async function Page({
  params,
}: PageProps<"/panel/campanas/[id]/instagram">) {
  const { id } = await params;
  return <InstagramPublishPage campaignId={id} />;
}
