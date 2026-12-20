import type { Metadata } from "next";
import { InstitutionAuthPage } from "@/components/auth/institution-auth-page";

export const metadata: Metadata = {
  title: "Registrar organización · Renova",
  description:
    "Crea la cuenta de tu organización ambiental para iniciar la capacitación y verificación Sello Renova.",
};

export default function InstitutionRegisterPage() {
  return <InstitutionAuthPage mode="register" />;
}
