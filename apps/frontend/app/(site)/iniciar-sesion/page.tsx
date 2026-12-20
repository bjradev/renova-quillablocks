import type { Metadata } from "next";
import { InstitutionAuthPage } from "@/components/auth/institution-auth-page";

export const metadata: Metadata = {
  title: "Iniciar sesión · Renova",
  description:
    "Accede a tu cuenta organizacional para gestionar campañas ambientales con Sello Renova.",
};

export default function InstitutionLoginPage() {
  return <InstitutionAuthPage mode="login" />;
}
