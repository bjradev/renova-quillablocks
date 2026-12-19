import type { Metadata } from "next";
import { InstitutionTemplates } from "@/components/institution/institution-templates";

export const metadata: Metadata = {
  title: "Plantillas · Panel institucional · Renova",
  description: "Plantillas para campañas, evidencias e informes de tu institución.",
};

export default function InstitutionTemplatesPage() {
  return <InstitutionTemplates />;
}
