import * as z from "zod";

export const institutionLoginSchema = z.object({
  email: z.email("Ingresa un correo válido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export type InstitutionLoginValues = z.infer<typeof institutionLoginSchema>;
