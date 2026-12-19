export type CampaignSortOption = "featured" | "recent" | "near-goal";

export interface CampaignInstitution {
  name: string;
  initials: string;
  avatarColor: "lime" | "blue" | "neutral" | "pink";
  verifiedAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  summary: string;
  location: string;
  impactHighlight: string;
  impactMilestones: [string, string, string];
  imageUrl: string;
  imageAlt: string;
  raisedUsd: number;
  goalUsd: number;
  donorsCount: number;
  daysLeft: number;
  createdAt: string;
  featured?: boolean;
  institution: CampaignInstitution;
}

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: "manglares-cienaga-grande",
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
    raisedUsd: 48650,
    goalUsd: 60000,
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
  },
  {
    id: "corales-islas-rosario",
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
    raisedUsd: 29400,
    goalUsd: 35000,
    donorsCount: 389,
    daysLeft: 12,
    createdAt: "2026-12-14",
    institution: {
      name: "Instituto Azul Sostenible",
      initials: "IA",
      avatarColor: "blue",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
  },
  {
    id: "paramo-agua-andina",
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
    raisedUsd: 34200,
    goalUsd: 40000,
    donorsCount: 514,
    daysLeft: 9,
    createdAt: "2026-12-16",
    institution: {
      name: "Red Montaña y Agua",
      initials: "MA",
      avatarColor: "lime",
      verifiedAt: "Sello Renova · Verificada 2025",
    },
  },
  {
    id: "energia-solar-escuelas-amazonas",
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
    raisedUsd: 18900,
    goalUsd: 30000,
    donorsCount: 231,
    daysLeft: 26,
    createdAt: "2026-12-18",
    institution: {
      name: "Alianza Sol Amazónico",
      initials: "SA",
      avatarColor: "neutral",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
  },
  {
    id: "corredor-jaguar-sierra",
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
    raisedUsd: 21750,
    goalUsd: 25000,
    donorsCount: 298,
    daysLeft: 7,
    createdAt: "2026-12-12",
    institution: {
      name: "BioSierra Conservación",
      initials: "BS",
      avatarColor: "lime",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
  },
  {
    id: "limpieza-rio-magdalena",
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
    raisedUsd: 15800,
    goalUsd: 28000,
    donorsCount: 187,
    daysLeft: 21,
    createdAt: "2026-12-17",
    institution: {
      name: "Ríos Limpios del Norte",
      initials: "RL",
      avatarColor: "blue",
      verifiedAt: "Sello Renova · Verificada 2026",
    },
  },
];

export const PLATFORM_IMPACT_METRICS = [
  {
    label: "Aportes entregados al planeta",
    value: "$168,700",
    detail: "Trazabilidad directa en cada ecosistema",
  },
  {
    label: "Personas donando hoy",
    value: "2,261",
    detail: "Comunidad activa respaldando causas reales",
  },
  {
    label: "Campañas verificadas",
    value: "100%",
    detail: "Todas con capacitación y Sello Renova",
  },
] as const;

export function getFundingPercentage(raisedUsd: number, goalUsd: number): number {
  if (goalUsd <= 0) return 0;
  return Math.min(100, Math.round((raisedUsd / goalUsd) * 100));
}

export function formatCurrencyUsd(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function fetchCampaigns(): Promise<Campaign[]> {
  // Simulated async boundary so Boneyard skeletons render during initial fetch & reload.
  await new Promise((resolve) => setTimeout(resolve, 650));
  return INITIAL_CAMPAIGNS;
}
