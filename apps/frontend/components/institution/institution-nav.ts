import {
  RiCopperCoinLine,
  RiFileCopyLine,
  RiGraduationCapLine,
  RiHomeLine,
  RiMegaphoneLine,
  RiVerifiedBadgeLine,
} from "@remixicon/react";
import type { DashboardNavItem } from "@/components/application/dashboard/dashboard-sidebar";

export const INSTITUTION_NAV_ITEMS: DashboardNavItem[] = [
  { key: "inicio", label: "Inicio", icon: RiHomeLine, href: "/panel" },
  {
    key: "fortalecimiento",
    label: "Fortalecimiento",
    icon: RiGraduationCapLine,
    href: "/panel/fortalecimiento",
  },
  {
    key: "sello",
    label: "Sello Renova",
    icon: RiVerifiedBadgeLine,
    href: "/panel/sello",
  },
  {
    key: "campanas",
    label: "Campañas",
    icon: RiMegaphoneLine,
    href: "/panel/campanas",
  },
  {
    key: "puntos",
    label: "Puntos",
    icon: RiCopperCoinLine,
    href: "/panel/puntos",
  },
  {
    key: "plantillas",
    label: "Plantillas",
    icon: RiFileCopyLine,
    href: "/panel/plantillas",
  },
];

export function getInstitutionNavKey(pathname: string) {
  if (pathname.startsWith("/panel/fortalecimiento")) return "fortalecimiento";
  if (pathname.startsWith("/panel/sello")) return "sello";
  if (pathname.startsWith("/panel/campanas")) return "campanas";
  if (pathname.startsWith("/panel/puntos")) return "puntos";
  if (pathname.startsWith("/panel/plantillas")) return "plantillas";
  return "inicio";
}
