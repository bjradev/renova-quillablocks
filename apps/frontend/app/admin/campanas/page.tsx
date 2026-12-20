import type { Metadata } from "next";
import { ReviewPage } from "@/components/admin/review-page";

export const metadata: Metadata = { title: "Campañas · Equipo Renova" };

export default function Page() {
  return <ReviewPage />;
}
