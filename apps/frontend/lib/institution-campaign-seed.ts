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
    supportingDocuments: [],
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
    supportingDocuments: [],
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
    supportingDocuments: [],
  },
  {
    id: "sendero-ecoturismo",
    institutionId: "inst-manglar-vivo",
    title: "Sendero elevado de interpretación del manglar",
    summary:
      "Construcción de una pasarela comunitaria en madera certificada para educación ambiental y recorridos guiados por pescadores locales.",
    location: "Tasajera, Magdalena",
    activityDate: "2027-02-18",
    impactHighlight: "650 metros de sendero interpretativo comunitario",
    impactMilestones: [
      "Diseño técnico y señalización educativa en 6 estaciones",
      "Pasarela elevada construida con mano de obra local",
      "12 guías comunitarios certificados en ecoturismo",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Sendero natural entre vegetación costera",
    raisedCop: 0,
    goalCop: 48_000_000,
    donorsCount: 0,
    daysLeft: 30,
    createdAt: "2026-12-14",
    institution: MANGROVE_INSTITUTION,
    budgetItems: money("mv-sendero-budget", [
      ["Madera certificada y pilotes", 24_000_000],
      ["Mano de obra comunitaria", 14_000_000],
      ["Señalización y formación de guías", 10_000_000],
    ]),
    deliverables: deliverables("mv-sendero-del", [
      "Pasarela elevada de 650 metros instalada y señalizada",
      "6 estaciones educativas sobre ecosistemas de manglar",
      "12 guías locales formados para operación sostenible",
    ]),
    paymentMilestones: money("mv-sendero-pay", [
      ["Compra de materiales certificados", 24_000_000],
      ["Construcción de pasarela", 14_400_000],
      ["Señalización y entrega final", 9_600_000],
    ]),
    status: "changes_requested",
    evidence: [],
    supportingDocuments: [
      {
        id: "doc-sendero-1",
        kind: "budget_support",
        name: "cotizacion-maderas-caribe.pdf",
        size: 418_200,
        uploadedAt: "2026-12-14T15:20:00.000Z",
      },
    ],
    reviewDecision: {
      reason: "Faltan soportes de permisos y cotización actualizada",
      details:
        "El presupuesto y los hitos son claros, pero necesitamos dos soportes adicionales para aprobar la publicación de la campaña.",
      decidedAt: "2026-12-16",
      reviewerName: "Comité de Verificación Renova",
      missingItems: [
        {
          id: "missing-1",
          label: "Aval de la junta comunitaria o permiso de paso",
          detail:
            "Adjunta la carta firmada por el consejo comunitario autorizando el trazado del sendero.",
        },
        {
          id: "missing-2",
          label: "Cotización desglosada de señalización educativa",
          detail:
            "La cotización cargada solo cubre madera y pilotes; falta el respaldo de los $ 10.000.000 de señalización.",
        },
      ],
    },
  },
  {
    id: "laboratorio-agua",
    institutionId: "inst-manglar-vivo",
    title: "Estación comunitaria de monitoreo de salinidad",
    summary:
      "Compra de sensores multiparámetro y capacitación técnica para medir salinidad y oxígeno disuelto en los caños de la Ciénaga.",
    location: "Pueblo Viejo, Magdalena",
    activityDate: "2027-03-05",
    impactHighlight: "10 puntos de muestreo semanal automatizados",
    impactMilestones: [
      "Instalación de 10 sensores de salinidad y oxígeno",
      "Tablero abierto con mediciones semanales",
      "Equipo local de 8 jóvenes entrenados en muestreo",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Cuerpo de agua rodeado de manglar",
    raisedCop: 0,
    goalCop: 85_000_000,
    donorsCount: 0,
    daysLeft: 35,
    createdAt: "2026-12-09",
    institution: MANGROVE_INSTITUTION,
    budgetItems: money("mv-lab-budget", [
      ["Sensores multiparámetro e importación", 51_000_000],
      ["Mantenimiento y calibración anual", 20_400_000],
      ["Capacitación técnica comunitaria", 13_600_000],
    ]),
    deliverables: deliverables("mv-lab-del", [
      "10 estaciones de medición calibradas y en operación",
      "Protocolo de monitoreo comunitario publicado",
      "8 técnicos locales formados en calibración y registro",
    ]),
    paymentMilestones: money("mv-lab-pay", [
      ["Adquisición de equipos", 51_000_000],
      ["Instalación y calibración en campo", 17_000_000],
      ["Primer trimestre de reportes verificados", 17_000_000],
    ]),
    status: "rejected",
    evidence: [],
    supportingDocuments: [
      {
        id: "doc-lab-1",
        kind: "budget_support",
        name: "presupuesto-sensores-v1.pdf",
        size: 312_000,
        uploadedAt: "2026-12-09T11:10:00.000Z",
      },
    ],
    reviewDecision: {
      reason: "Presupuesto de equipos sin soporte de proveedor y primer hito elevado",
      details:
        "No pudimos aprobar la solicitud en esta revisión porque el 60% del presupuesto se libera en el primer hito sin cotización formal del fabricante ni garantía de soporte técnico en Colombia.",
      decidedAt: "2026-12-12",
      reviewerName: "Comité de Verificación Renova",
      missingItems: [
        {
          id: "rej-1",
          label: "Cotización formal de proveedor autorizado",
          detail:
            "El archivo cargado corresponde a una estimación interna sin membrete ni garantía.",
        },
        {
          id: "rej-2",
          label: "Rebalanceo del desembolso inicial",
          detail:
            "Para equipamiento importado el primer hito no debe superar el 45% sin orden de compra verificada.",
        },
      ],
    },
  },
  {
    id: "bancos-ostras",
    institutionId: "inst-manglar-vivo",
    title: "Recuperación de bancos naturales de ostras filtradoras",
    summary:
      "Siembra piloto de sustratos naturales para restablecer colonias de ostras que mejoren la calidad del agua en la zona estuarina.",
    location: "Ciénaga Grande, Magdalena",
    activityDate: "2027-01-22",
    impactHighlight: "4 hectáreas de sustrato estuarino recuperadas",
    impactMilestones: [
      "Instalación de colectores biodegradables en 4 zonas",
      "Monitoreo de fijación larval durante 6 meses",
      "Acuerdos de veda temporal con pescadores",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Ecosistema marino costero",
    raisedCop: 0,
    goalCop: 54_000_000,
    donorsCount: 0,
    daysLeft: 0,
    createdAt: "2026-12-03",
    institution: MANGROVE_INSTITUTION,
    budgetItems: money("mv-ostras-budget", [
      ["Colectores biodegradables y transporte", 27_000_000],
      ["Jornales y acuerdos de veda", 16_200_000],
      ["Seguimiento biológico", 10_800_000],
    ]),
    deliverables: deliverables("mv-ostras-del", [
      "4 hectáreas con colectores biodegradables instalados",
      "Acuerdos de veda firmados con 3 asociaciones pesqueras",
      "Informe semestral de fijación y calidad del agua",
    ]),
    paymentMilestones: money("mv-ostras-pay", [
      ["Despliegue de colectores", 27_000_000],
      ["Monitoreo intermedio", 13_500_000],
      ["Informe de cierre y verificación", 13_500_000],
    ]),
    status: "cancelled",
    evidence: [],
    supportingDocuments: [],
    reviewDecision: {
      reason: "Permiso ambiental costero vencido antes de la apertura",
      details:
        "La campaña fue cancelada preventivamente porque la resolución de intervención en zona estuarina expiró antes de iniciar el recaudo. Si ya cuentan con la renovación vigente, pueden apelar para reactivar la evaluación.",
      decidedAt: "2026-12-10",
      reviewerName: "Dirección de Cumplimiento Renova",
    },
  },
];
