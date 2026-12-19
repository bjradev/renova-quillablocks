import type { Metadata } from "next";
import { InstitutionStrengthening } from "@/components/institution/institution-strengthening";

export const metadata: Metadata = {
  title: "Fortalecimiento · Panel institucional · Renova",
  description:
    "Módulos de marketing digital, formulación de proyectos y contabilidad.",
};

export default function InstitutionStrengtheningPage() {
  return <InstitutionStrengthening />;
}
