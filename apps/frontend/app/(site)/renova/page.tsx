import type { Metadata } from "next";
import { RenovaDonationsPage } from "@/components/campaigns/renova-donations-page";

export const metadata: Metadata = {
  title: "Aportes de Renova",
  description:
    "Las campañas que Renova ha apoyado con sus propias donaciones, con el comprobante de cada una.",
};

export default function Page() {
  return <RenovaDonationsPage />;
}
