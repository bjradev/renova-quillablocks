import {
  deliverables,
  isPublicCampaign,
  money,
  type Campaign,
} from "@/lib/campaigns";
import { INSTITUTION_SEED_CAMPAIGNS } from "@/lib/institution-campaign-seed";

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: "manglares-cienaga-grande",
    institutionId: "inst-caribe-vivo",
    title: "Restauración de 120 hectáreas de manglar en la Ciénaga Grande",
    summary:
      "Siembra comunitaria de plántulas nativas de mangle rojo y rehabilitación de caños hídricos junto a familias pescadoras del Caribe colombiano.",
    location: "Ciénaga Grande, Magdalena",
    impactHighlight: "120 ha de manglar restauradas",
    impactMilestones: [
      "45,000 plántulas de mangle rojo cultivadas en viveros comunitarios",
      "Reapertura de 3 canales hídricos clave para oxígeno y fauna",
      "Empleo verde directo para 38 familias pescadoras locales",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Bosque denso verde con rayos de luz natural",
    raisedCop: 194_600_000,
    goalCop: 240_000_000,
    donorsCount: 642,
    daysLeft: 18,
    createdAt: "2026-12-10",
    featured: true,
    institution: {
      name: "Fundación Caribe Vivo",
      initials: "CV",
      avatarColor: "lime",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
    budgetItems: money("manglar-budget", [
      ["Viveros y plántulas de mangle rojo", 120_000_000],
      ["Reapertura de caños hídricos", 70_000_000],
      ["Empleo verde para familias pescadoras", 50_000_000],
    ]),
    deliverables: deliverables("manglar-del", [
      "45,000 plántulas de mangle rojo cultivadas en viveros comunitarios",
      "Reapertura de 3 canales hídricos clave para oxígeno y fauna",
      "Empleo verde directo para 38 familias pescadoras locales",
    ]),
    paymentMilestones: money("manglar-pay", [
      ["Viveros instalados y primera siembra", 120_000_000],
      ["Caños hídricos reabiertos", 60_000_000],
      ["Cierre con evidencia de restauración", 60_000_000],
    ]),
    status: "active",
    evidence: [],
    supportingDocuments: [],
  },
  {
    id: "corales-islas-rosario",
    institutionId: "inst-azul-sostenible",
    title: "Guarderías de coral resilientes al blanqueamiento marino",
    summary:
      "Instalación de viveros submarinos para propagar corales cuerno de alce y recuperar arrecifes degradados.",
    location: "Islas del Rosario, Bolívar",
    impactHighlight: "450 colonias de coral sembradas",
    impactMilestones: [
      "12 viveros submarinos de propagación asistida instalados",
      "Monitoreo mensual de temperatura y recuperación arrecifal",
      "Capacitación de 15 buzos locales como guardianes del coral",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Arrecife de coral saludable bajo aguas cristalinas",
    raisedCop: 117_600_000,
    goalCop: 140_000_000,
    donorsCount: 389,
    daysLeft: 12,
    createdAt: "2026-12-14",
    institution: {
      name: "Instituto Azul Sostenible",
      initials: "IA",
      avatarColor: "blue",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
    budgetItems: money("coral-budget", [
      ["Viveros submarinos y fragmentos de coral", 70_000_000],
      ["Monitoreo arrecifal", 40_000_000],
      ["Formación de buzos locales", 30_000_000],
    ]),
    deliverables: deliverables("coral-del", [
      "12 viveros submarinos de propagación asistida instalados",
      "Monitoreo mensual de temperatura y recuperación arrecifal",
      "Capacitación de 15 buzos locales como guardianes del coral",
    ]),
    paymentMilestones: money("coral-pay", [
      ["Viveros instalados", 70_000_000],
      ["Primer ciclo de monitoreo", 35_000_000],
      ["Cierre con evidencia de colonias sembradas", 35_000_000],
    ]),
    status: "active",
    evidence: [],
    supportingDocuments: [],
  },
  {
    id: "paramo-agua-andina",
    institutionId: "inst-montana-agua",
    title: "Protección de frailejones y cuencas de agua en páramos altoandinos",
    summary:
      "Cercado vivo, monitoreo satelital y brigadas de conservación para proteger nacimientos de agua potable.",
    location: "Páramo de Santurbán, Santander",
    impactHighlight: "18 nacimientos de agua protegidos",
    impactMilestones: [
      "Siembra de 6,000 frailejones nativos en zonas degradadas",
      "Protección directa de 18 quebradas que abastecen comunidades",
      "Sensores climáticos comunitarios para alertas tempranas",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Montañas altoandinas cubiertas de vegetación y neblina",
    raisedCop: 136_800_000,
    goalCop: 160_000_000,
    donorsCount: 514,
    daysLeft: 9,
    createdAt: "2026-12-16",
    institution: {
      name: "Red Montaña y Agua",
      initials: "MA",
      avatarColor: "lime",
      verifiedAt: "Sello Renova · Verificada 2025",
    },
    budgetItems: money("paramo-budget", [
      ["Siembra de frailejones y cercado vivo", 80_000_000],
      ["Protección de quebradas", 50_000_000],
      ["Sensores climáticos comunitarios", 30_000_000],
    ]),
    deliverables: deliverables("paramo-del", [
      "Siembra de 6,000 frailejones nativos en zonas degradadas",
      "Protección directa de 18 quebradas que abastecen comunidades",
      "Sensores climáticos comunitarios para alertas tempranas",
    ]),
    paymentMilestones: money("paramo-pay", [
      ["Siembra inicial de frailejones", 80_000_000],
      ["Quebradas protegidas", 40_000_000],
      ["Cierre con evidencia de nacimientos", 40_000_000],
    ]),
    status: "active",
    evidence: [],
    supportingDocuments: [],
  },
  {
    id: "energia-solar-escuelas-amazonas",
    institutionId: "inst-sol-amazonico",
    title: "Microrredes solares limpias para reservas indígenas amazónicas",
    summary:
      "Reemplazo de generadores diésel por paneles fotovoltaicos comunitarios que reducen emisiones y protegen la selva.",
    location: "Leticia, Amazonas",
    impactHighlight: "42 toneladas de CO₂ evitadas/año",
    impactMilestones: [
      "Energía solar limpia para 4 escuelas y centros comunitarios",
      "Eliminación de más de 14,000 litros de diésel al año",
      "Formación técnica local para mantenimiento autónomo",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Paneles solares generando energía limpia bajo cielo despejado",
    raisedCop: 75_600_000,
    goalCop: 120_000_000,
    donorsCount: 231,
    daysLeft: 26,
    createdAt: "2026-12-18",
    institution: {
      name: "Alianza Sol Amazónico",
      initials: "SA",
      avatarColor: "neutral",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
    budgetItems: money("solar-budget", [
      ["Paneles, inversores y microrredes", 70_000_000],
      ["Instalación comunitaria", 30_000_000],
      ["Formación técnica local", 20_000_000],
    ]),
    deliverables: deliverables("solar-del", [
      "Energía solar limpia para 4 escuelas y centros comunitarios",
      "Eliminación de más de 14,000 litros de diésel al año",
      "Formación técnica local para mantenimiento autónomo",
    ]),
    paymentMilestones: money("solar-pay", [
      ["Equipos solares adquiridos", 60_000_000],
      ["Microrredes instaladas", 30_000_000],
      ["Cierre con evidencia de operación", 30_000_000],
    ]),
    status: "active",
    evidence: [],
    supportingDocuments: [],
  },
  {
    id: "corredor-jaguar-sierra",
    institutionId: "inst-biosierra",
    title: "Corredor biológico y cámaras trampa en la Sierra Nevada",
    summary:
      "Reconexión de bosques nativos fragmentados para proteger fauna silvestre amenazada y especies endémicas.",
    location: "Sierra Nevada, Santa Marta",
    impactHighlight: "850 ha de bosque conectadas",
    impactMilestones: [
      "30 cámaras trampa para seguimiento de fauna silvestre",
      "Acuerdos de conservación voluntaria con 14 fincas vecinas",
      "Restauración de corredores riparios con árboles nativos",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Bosque tropical montañoso entre nubes matutinas",
    raisedCop: 87_000_000,
    goalCop: 100_000_000,
    donorsCount: 298,
    daysLeft: 7,
    createdAt: "2026-12-12",
    institution: {
      name: "BioSierra Conservación",
      initials: "BS",
      avatarColor: "lime",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
    budgetItems: money("jaguar-budget", [
      ["Cámaras trampa y monitoreo", 40_000_000],
      ["Acuerdos de conservación", 35_000_000],
      ["Restauración de corredores riparios", 25_000_000],
    ]),
    deliverables: deliverables("jaguar-del", [
      "30 cámaras trampa para seguimiento de fauna silvestre",
      "Acuerdos de conservación voluntaria con 14 fincas vecinas",
      "Restauración de corredores riparios con árboles nativos",
    ]),
    paymentMilestones: money("jaguar-pay", [
      ["Cámaras instaladas", 50_000_000],
      ["Acuerdos firmados", 25_000_000],
      ["Cierre con evidencia del corredor", 25_000_000],
    ]),
    status: "active",
    evidence: [],
    supportingDocuments: [],
  },
  {
    id: "limpieza-rio-magdalena",
    institutionId: "inst-rios-limpios",
    title: "Barreras flotantes para retener plásticos en el río Magdalena",
    summary:
      "Despliegue de biobarreras recolectoras y centros de transformación circular operados por cooperativas ribereñas.",
    location: "Barranquilla, Atlántico",
    impactHighlight: "14 toneladas de plástico retenidas",
    impactMilestones: [
      "Instalación de 4 biobarreras estratégicas antes de la desembocadura",
      "Clasificación y reciclaje trazable con cooperativas ribereñas",
      "Jornadas mensuales abiertas de limpieza y educación ambiental",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Río y valle verde rodeado de naturaleza",
    raisedCop: 63_200_000,
    goalCop: 112_000_000,
    donorsCount: 187,
    daysLeft: 21,
    createdAt: "2026-12-17",
    institution: {
      name: "Ríos Limpios del Norte",
      initials: "RL",
      avatarColor: "blue",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
    budgetItems: money("rio-budget", [
      ["Biobarreras y logística fluvial", 56_000_000],
      ["Centros de transformación circular", 32_000_000],
      ["Jornadas de limpieza y educación", 24_000_000],
    ]),
    deliverables: deliverables("rio-del", [
      "Instalación de 4 biobarreras estratégicas antes de la desembocadura",
      "Clasificación y reciclaje trazable con cooperativas ribereñas",
      "Jornadas mensuales abiertas de limpieza y educación ambiental",
    ]),
    paymentMilestones: money("rio-pay", [
      ["Biobarreras instaladas", 56_000_000],
      ["Centros de reciclaje operando", 28_000_000],
      ["Cierre con evidencia de plástico retenido", 28_000_000],
    ]),
    status: "active",
    evidence: [],
    supportingDocuments: [],
  },
  {
    id: "restauracion-manglar-cerrada",
    institutionId: "inst-caribe-vivo",
    title: "Viveros comunitarios de mangle en Ciénaga Grande",
    summary:
      "Montaje de viveros comunitarios y siembra de mangle rojo con familias pescadoras para recuperar el borde hídrico.",
    location: "Ciénaga Grande, Magdalena",
    impactHighlight: "8,000 plántulas de mangle sembradas",
    impactMilestones: [
      "Viveros comunitarios instalados y en operación",
      "8,000 plántulas de mangle rojo sembradas",
      "Brigadas locales de mantenimiento hídrico",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Manglar y vegetación costera",
    raisedCop: 96_000_000,
    goalCop: 96_000_000,
    donorsCount: 274,
    daysLeft: 0,
    createdAt: "2026-10-02",
    institution: {
      name: "Fundación Caribe Vivo",
      initials: "CV",
      avatarColor: "lime",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
    budgetItems: money("manglar-cerrada-budget", [
      ["Viveros y plántulas de mangle rojo", 48_000_000],
      ["Jornales de siembra comunitaria", 30_000_000],
      ["Seguimiento y mantenimiento", 18_000_000],
    ]),
    deliverables: deliverables("manglar-cerrada-del", [
      "Viveros comunitarios instalados y en operación",
      "8,000 plántulas de mangle rojo sembradas",
      "Brigadas locales de mantenimiento hídrico",
    ]),
    paymentMilestones: money("manglar-cerrada-pay", [
      ["Viveros instalados", 48_000_000],
      ["Siembra comunitaria", 30_000_000],
      ["Cierre con evidencia de restauración", 18_000_000],
    ]),
    status: "completed",
    evidence: [
      {
        id: "manglar-cerrada-ev-1",
        name: "vivero-comunitario.jpg",
        size: 842_000,
        uploadedAt: "2026-11-18T14:20:00.000Z",
        previewUrl:
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "manglar-cerrada-ev-2",
        name: "siembra-mangle-rojo.jpg",
        size: 910_400,
        uploadedAt: "2026-11-18T14:24:00.000Z",
        previewUrl:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "manglar-cerrada-ev-3",
        name: "borde-hidrico-recuperado.jpg",
        size: 768_200,
        uploadedAt: "2026-11-18T14:28:00.000Z",
        previewUrl:
          "https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    supportingDocuments: [],
  },
];

export const SEED_CAMPAIGNS: Campaign[] = [
  ...INITIAL_CAMPAIGNS,
  ...INSTITUTION_SEED_CAMPAIGNS,
];

const PUBLIC_SEED_CAMPAIGNS = SEED_CAMPAIGNS.filter(isPublicCampaign);

const PUBLIC_RAISED_COP = PUBLIC_SEED_CAMPAIGNS.reduce(
  (sum, campaign) => sum + campaign.raisedCop,
  0,
);
const PUBLIC_DONORS = PUBLIC_SEED_CAMPAIGNS.reduce(
  (sum, campaign) => sum + campaign.donorsCount,
  0,
);

export const PLATFORM_IMPACT_METRICS = [
  {
    label: "Aportes entregados al planeta",
    value: new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(PUBLIC_RAISED_COP),
    detail: "Trazabilidad directa en cada ecosistema",
  },
  {
    label: "Personas donando hoy",
    value: PUBLIC_DONORS.toLocaleString("es-CO"),
    detail: "Comunidad activa respaldando causas reales",
  },
  {
    label: "Campañas verificadas",
    value: "100%",
    detail: "Todas con capacitación y Sello Renova",
  },
] as const;
