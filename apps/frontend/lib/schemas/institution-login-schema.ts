import * as z from "zod";

export const institutionLoginSchema = z.object({
  email: z.email("Ingresa un correo válido"),
});

export type InstitutionLoginValues = z.infer<typeof institutionLoginSchema>;
