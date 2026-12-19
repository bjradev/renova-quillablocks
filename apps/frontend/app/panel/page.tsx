import type { Metadata } from "next";
import { InstitutionHome } from "@/components/institution/institution-home";

export const metadata: Metadata = {
  title: "Inicio · Panel institucional · Renova",
  description: "Estadísticas, campañas y estado de aprobación de tu institución.",
};

export default function InstitutionPanelHomePage() {
  return <InstitutionHome />;
}
