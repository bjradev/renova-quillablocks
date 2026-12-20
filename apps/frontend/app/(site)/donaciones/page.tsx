import type { Metadata } from "next";
import { MyDonationsPage } from "@/components/campaigns/my-donations-page";

export const metadata: Metadata = {
  title: "Mis donaciones · Renova",
  description: "Tus aportes y el avance de las campañas que apoyaste.",
  robots: { index: false },
};

export default function DonationsPage() {
  return <MyDonationsPage />;
}
