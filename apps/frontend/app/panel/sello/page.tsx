import type { Metadata } from "next";
import { InstitutionSealRequest } from "@/components/institution/institution-seal-request";

export const metadata: Metadata = {
  title: "Sello Renova · Panel organizacional · Renova",
  description:
    "Datos del responsable, verificación de identidad y solicitud del Sello Renova.",
};

export default function InstitutionSealPage() {
  return <InstitutionSealRequest />;
}
