export type TemplateCategory =
  | "proyectos"
  | "finanzas"
  | "comunicacion"
  | "impacto"
  | "sector";

export type TemplateFilter = "all" | TemplateCategory;

export type TemplateFormat = "pdf" | "csv";

export interface InstitutionTemplate {
  id: string;
  title: string;
  utility: string;
  category: TemplateCategory;
  group: string;
  format: TemplateFormat;
  fields: string[];
}

export { INSTITUTION_TEMPLATES } from "@/lib/institution-template-catalog";

export const TEMPLATE_FILTERS: Array<{ id: TemplateFilter; label: string }> = [
  { id: "all", label: "Todas" },
  { id: "proyectos", label: "Proyectos" },
  { id: "finanzas", label: "Finanzas" },
  { id: "comunicacion", label: "Comunicación" },
  { id: "impacto", label: "Impacto" },
  { id: "sector", label: "Sector" },
];

export const TEMPLATE_GROUPS = [
  "Formulación de proyectos",
  "Administración y contabilidad",
  "Marketing y comunicación",
  "Seguimiento y transparencia",
  "Conservación ambiental",
  "Economía circular",
  "Turismo sostenible",
  "Desarrollo territorial",
] as const;

export function getTemplateFileName(template: InstitutionTemplate) {
  return `${template.title}.${template.format}`;
}

export function matchesTemplateQuery(
  template: InstitutionTemplate,
  query: string,
) {
  const haystack =
    `${template.title} ${template.utility} ${template.group}`.toLowerCase();
  return haystack.includes(query);
}
