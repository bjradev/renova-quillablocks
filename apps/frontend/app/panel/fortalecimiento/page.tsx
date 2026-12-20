import type { Metadata } from "next";
import { InstitutionStrengthening } from "@/components/institution/institution-strengthening";

export const metadata: Metadata = {
  title: "Fortalecimiento · Panel organizacional · Renova",
  description:
    "Ruta de microvideos para preparar a la organización antes de pedir fondos.",
};

export default function InstitutionStrengtheningPage() {
  return <InstitutionStrengthening />;
}
