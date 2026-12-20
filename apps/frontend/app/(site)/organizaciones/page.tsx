import type { Metadata } from "next";
import { InstitutionsPageClient } from "@/components/institutions/institutions-page-client";

export const metadata: Metadata = {
  title: "Para organizaciones · Sello Renova",
  description:
    "Conoce el proceso de capacitación acompañada y verificación Sello Renova para que tu organización ambiental publique campañas verificadas.",
};

export default function InstitutionsPage() {
  return <InstitutionsPageClient />;
}
