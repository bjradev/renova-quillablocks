export const STRENGTHENING_VIDEO_SRC = "/video-hero-compress.mp4";

export interface StrengtheningVideo {
  id: string;
  code: string;
  title: string;
  summary: string;
  durationLabel: string;
  moduleId: string;
}

export interface StrengtheningModule {
  id: string;
  title: string;
  objective: string;
  durationLabel: string;
  activity: string;
  deliverable: string;
}

export const STRENGTHENING_MODULES: StrengtheningModule[] = [
  {
    id: "intro",
    title: "Introducción",
    objective: "Conocer el programa, el Sello Renova y el camino a donaciones protegidas.",
    durationLabel: "2 min",
    activity: "Revisar el recorrido de fortalecimiento y el caso Reciclando al ritmo de la comunidad.",
    deliverable: "Ruta de preparación clara para la organización.",
  },
  {
    id: "marketing",
    title: "Marketing digital",
    objective: "Comunicar el propósito, generar confianza y conectar con donantes.",
    durationLabel: "14 min",
    activity: "Redactar la presentación de la organización y crear una publicación de la causa.",
    deliverable: "Perfil organizacional y primera pieza de comunicación.",
  },
  {
    id: "proyectos",
    title: "Formulación de proyectos",
    objective: "Convertir una necesidad del territorio en un proyecto financiable.",
    durationLabel: "17 min",
    activity: "Formular un proyecto real con la plantilla guiada de Renova.",
    deliverable: "Borrador de campaña con meta, presupuesto, hitos e indicadores.",
  },
  {
    id: "contabilidad",
    title: "Contabilidad y transparencia",
    objective: "Administrar los recursos recibidos y demostrar su utilización.",
    durationLabel: "16 min",
    activity: "Simular la recepción de fondos, un gasto y la carga de evidencias.",
    deliverable: "Registro financiero básico y rendición de cuentas simulada.",
  },
];

export const STRENGTHENING_VIDEOS: StrengtheningVideo[] = [
  {
    id: "v00",
    code: "V00",
    title: "Bienvenido a Renova: de tu causa al impacto",
    summary: "Programa, Sello Renova y camino para acceder a donaciones protegidas.",
    durationLabel: "2 min",
    moduleId: "intro",
  },
  {
    id: "v01",
    code: "V01",
    title: "Construye tu identidad",
    summary: "Propósito, misión, identidad y propuesta de valor de la organización.",
    durationLabel: "4 min",
    moduleId: "marketing",
  },
  {
    id: "v02",
    code: "V02",
    title: "Cuenta historias que generen impacto",
    summary: "Storytelling, problemática y el cambio que se quiere lograr.",
    durationLabel: "5 min",
    moduleId: "marketing",
  },
  {
    id: "v03",
    code: "V03",
    title: "Difunde tu causa y conecta con donantes",
    summary: "WhatsApp, redes, fotografías, videos y llamados a la acción.",
    durationLabel: "5 min",
    moduleId: "marketing",
  },
  {
    id: "v04",
    code: "V04",
    title: "De una necesidad a un proyecto",
    summary: "Problema, beneficiarios, objetivos y resultados esperados.",
    durationLabel: "5 min",
    moduleId: "proyectos",
  },
  {
    id: "v05",
    code: "V05",
    title: "¿Cuánto dinero necesitas realmente?",
    summary: "Presupuesto, recursos, cotizaciones y meta de recaudación.",
    durationLabel: "6 min",
    moduleId: "proyectos",
  },
  {
    id: "v06",
    code: "V06",
    title: "Organiza tu proyecto por etapas",
    summary: "Cronograma, entregables, hitos de pago, indicadores y evidencias.",
    durationLabel: "6 min",
    moduleId: "proyectos",
  },
  {
    id: "v07",
    code: "V07",
    title: "Contabilidad sin complicaciones",
    summary: "Ingresos, egresos, saldos y separación de fondos.",
    durationLabel: "5 min",
    moduleId: "contabilidad",
  },
  {
    id: "v08",
    code: "V08",
    title: "Cómo registrar y justificar tus gastos",
    summary: "Facturas, soportes, movimientos y control presupuestario.",
    durationLabel: "5 min",
    moduleId: "contabilidad",
  },
  {
    id: "v09",
    code: "V09",
    title: "Donaciones transparentes con Renova",
    summary: "Fondos protegidos, evidencias, hitos y uso de la billetera.",
    durationLabel: "6 min",
    moduleId: "contabilidad",
  },
];

export const STRENGTHENING_VIDEO_IDS = STRENGTHENING_VIDEOS.map((video) => video.id);

export function getStrengtheningVideo(videoId: string) {
  return STRENGTHENING_VIDEOS.find((video) => video.id === videoId);
}

export function getModuleVideos(moduleId: string) {
  return STRENGTHENING_VIDEOS.filter((video) => video.moduleId === moduleId);
}
