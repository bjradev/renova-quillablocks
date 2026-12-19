import type { Metadata } from "next";
import { InstitutionHome } from "@/components/institution/institution-home";

export const metadata: Metadata = {
  title: "Inicio · Panel institucional · Renova",
  description: "Perfil y estado de aprobación de tu institución en Renova.",
};

export default function InstitutionPanelHomePage() {
  return <InstitutionHome />;
}
