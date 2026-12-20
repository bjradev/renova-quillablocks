import type { Metadata } from "next";
import { EvidencePage } from "@/components/admin/evidence-page";

export const metadata: Metadata = { title: "Evidencias y pagos · Equipo Renova" };

export default function Page() {
  return <EvidencePage />;
}
