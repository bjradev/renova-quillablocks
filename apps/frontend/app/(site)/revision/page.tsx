import type { Metadata } from "next";
import { ReviewPage } from "@/components/admin/review-page";

export const metadata: Metadata = {
  title: "Revisión de campañas · Renova",
  description: "Aprueba las campañas y crea su fondo protegido.",
  robots: { index: false },
};

export default function CampaignReviewPage() {
  return <ReviewPage />;
}
