import type { Metadata } from "next";
import { InstitutionTemplates } from "@/components/institution/institution-templates";

export const metadata: Metadata = {
  title: "Plantillas · Panel organizacional · Renova",
  description:
    "Herramientas prácticas para planificar, gestionar y demostrar el impacto de tu organización.",
};

export default function InstitutionTemplatesPage() {
  return <InstitutionTemplates />;
}
