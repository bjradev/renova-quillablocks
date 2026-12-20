import type { Metadata } from "next";
import { InstitutionHome } from "@/components/institution/institution-home";

export const metadata: Metadata = {
  title: "Inicio · Panel organizacional · Renova",
  description: "Estadísticas, campañas y estado de aprobación de tu organización.",
};

export default function InstitutionPanelHomePage() {
  return <InstitutionHome />;
}
