import * as z from "zod";

export const DOCUMENT_TYPES = [
  { id: "CC", label: "Cédula de ciudadanía" },
  { id: "CE", label: "Cédula de extranjería" },
  { id: "PPT", label: "Permiso por Protección Temporal" },
  { id: "PASSPORT", label: "Pasaporte" },
] as const;

export function getDocumentTypeLabel(id: string): string {
  return DOCUMENT_TYPES.find((type) => type.id === id)?.label ?? id;
}

const requiredText = (message: string, max = 120) =>
  z.string().trim().min(1, message).max(max, "El texto es demasiado largo");

export const responsibleSchema = z.object({
  firstName: requiredText("Escribe el nombre"),
  lastName: requiredText("Escribe el apellido"),
  documentType: z
    .string()
    .refine(
      (value) => DOCUMENT_TYPES.some((type) => type.id === value),
      "Elige el tipo de documento",
    ),
  documentNumber: z
    .string()
    .refine(
      (value) => /^[A-Za-z0-9]{4,20}$/.test(value.replace(/[\s.-]/g, "")),
      "Escribe un número de documento válido",
    ),
  departmentCode: z.string().min(1, "Elige el departamento"),
  municipalityCode: z.string().min(1, "Elige la ciudad o municipio"),
  address: requiredText("Escribe la dirección", 200),
});

export type ResponsibleValues = z.infer<typeof responsibleSchema>;
