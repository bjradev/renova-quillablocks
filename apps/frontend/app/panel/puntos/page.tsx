import type { Metadata } from "next";
import { InstitutionPoints } from "@/components/institution/institution-points";

export const metadata: Metadata = {
  title: "Puntos · Panel organizacional · Renova",
  description:
    "Puntos generados por tus campañas para canjear en la tienda de afiliados.",
};

export default function InstitutionPointsPage() {
  return <InstitutionPoints />;
}
