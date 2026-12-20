import type { Metadata } from "next";
import { RenovaSupportPage } from "@/components/admin/renova-support-page";

export const metadata: Metadata = { title: "Aportes · Equipo Renova" };

export default function Page() {
  return <RenovaSupportPage />;
}
