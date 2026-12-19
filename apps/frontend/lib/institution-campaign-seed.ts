import {
  deliverables,
  money,
  type Campaign,
  type CampaignInstitution,
} from "@/lib/campaigns";

const MANGROVE_INSTITUTION: CampaignInstitution = {
  name: "Fundación Manglar Vivo",
  initials: "MV",
  avatarColor: "lime",
  verifiedAt: "Sello Renova · Verificada 2026",
};

export const INSTITUTION_SEED_CAMPAIGNS: Campaign[] = [
  {
    id: "manglar-cienaga",
    institutionId: "inst-manglar-vivo",
    title: "Restauración de manglar en la Ciénaga Grande",
    summary:
      "Siembra comunitaria de mangle rojo y recuperación de borde hídrico con familias pescadoras de la Ciénaga Grande.",
    location: "Ciénaga Grande, Magdalena",
    impactHighlight: "40 ha de manglar restauradas",
    impactMilestones: [
      "12,000 plántulas de mangle rojo sembradas",
      "Vivero comunitario en operación",
      "Brigadas locales de mantenimiento hídrico",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Manglar y vegetación costera",
    raisedCop: 73_600_000,
    goalCop: 128_000_000,
    donorsCount: 146,
    daysLeft: 24,
    createdAt: "2026-12-08",
    institution: MANGROVE_INSTITUTION,
    budgetItems: money("mv-manglar-budget", [
      ["Plántulas y vivero comunitario", 64_000_000],
      ["Jornales de siembra y mantenimiento", 40_000_000],
      ["Logística y seguimiento", 24_000_000],
    ]),
    deliverables: deliverables("mv-manglar-del", [
      "12,000 plántulas de mangle rojo sembradas",
      "Vivero comunitario en operación",
      "Brigadas locales de mantenimiento hídrico",
    ]),
    paymentMilestones: money("mv-manglar-pay", [
      ["Vivero listo y primera siembra", 64_000_000],
      ["Mantenimiento de parcelas", 32_000_000],
      ["Cierre con evidencia de restauración", 32_000_000],
    ]),
    status: "active",
    evidence: [],
  },
  {
    id: "vivero-mangle",
    institutionId: "inst-manglar-vivo",
    title: "Vivero comunitario de mangle rojo",
    summary:
      "Montaje de un vivero comunitario para abastecer jornadas de siembra y formar a jóvenes locales.",
    location: "Ciénaga Grande, Magdalena",
    impactHighlight: "8,000 plántulas producidas",
    impactMilestones: [
      "Vivero comunitario construido y en operación",
      "8,000 plántulas de mangle rojo producidas",
      "Formación de 20 jóvenes locales",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Paisaje natural con vegetación y luz solar",
    raisedCop: 36_800_000,
    goalCop: 60_000_000,
    donorsCount: 81,
    daysLeft: 16,
    createdAt: "2026-12-11",
    institution: MANGROVE_INSTITUTION,
    budgetItems: money("mv-vivero-budget", [
      ["Infraestructura del vivero", 30_000_000],
      ["Insumos y plántulas madre", 18_000_000],
      ["Formación comunitaria", 12_000_000],
    ]),
    deliverables: deliverables("mv-vivero-del", [
      "Vivero comunitario construido y en operación",
      "8,000 plántulas de mangle rojo producidas",
      "Formación de 20 jóvenes locales",
    ]),
    paymentMilestones: money("mv-vivero-pay", [
      ["Vivero construido", 30_000_000],
      ["Producción de plántulas", 15_000_000],
      ["Cierre con evidencia de formación", 15_000_000],
    ]),
    status: "active",
    evidence: [],
  },
  {
    id: "canos-hidricos",
    institutionId: "inst-manglar-vivo",
    title: "Reapertura de caños hídricos",
    summary:
      "Limpieza y reapertura de caños para recuperar el flujo de agua y oxígeno hacia el manglar.",
    location: "Ciénaga Grande, Magdalena",
    impactHighlight: "3 caños hídricos reabiertos",
    impactMilestones: [
      "Diagnóstico comunitario de 3 caños priorizados",
      "Reapertura y limpieza de canales",
      "Monitoreo de flujo y fauna asociada",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Canal de agua entre vegetación",
    raisedCop: 24_400_000,
    goalCop: 72_000_000,
    donorsCount: 54,
    daysLeft: 31,
    createdAt: "2026-12-13",
    institution: MANGROVE_INSTITUTION,
    budgetItems: money("mv-canos-budget", [
      ["Maquinaria y jornales de limpieza", 36_000_000],
      ["Monitoreo hídrico", 20_000_000],
      ["Socialización comunitaria", 16_000_000],
    ]),
    deliverables: deliverables("mv-canos-del", [
      "Diagnóstico comunitario de 3 caños priorizados",
      "Reapertura y limpieza de canales",
      "Monitoreo de flujo y fauna asociada",
    ]),
    paymentMilestones: money("mv-canos-pay", [
      ["Diagnóstico y apertura inicial", 36_000_000],
      ["Canales rehabilitados", 18_000_000],
      ["Cierre con evidencia de flujo", 18_000_000],
    ]),
    status: "active",
    evidence: [],
  },
];
