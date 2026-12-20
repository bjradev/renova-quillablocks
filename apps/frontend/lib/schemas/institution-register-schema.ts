import * as z from "zod";

const optionalWebsite = z.union([
  z.literal(""),
  z.httpUrl("Ingresa un sitio web válido"),
]);

const optionalInstagram = z
  .string()
  .refine(
    (value) =>
      value === "" ||
      /^@?[A-Za-z0-9._]{1,30}$/.test(value) ||
      /^https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._]+\/?$/i.test(value),
    "Ingresa un usuario o URL de Instagram válido",
  );

export const institutionRegisterSchema = z.object({
  institutionName: z
    .string()
    .min(1, "Ingresa el nombre de la fundación u organización"),
  email: z.email("Ingresa un correo válido"),
  phoneCountry: z
    .string()
    .regex(/^[A-Z]{2}$/, "Selecciona un país"),
  phoneNumber: z
    .string()
    .min(1, "Ingresa un número de contacto")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 6 && digits.length <= 15;
    }, "Ingresa un número de contacto válido"),
  instagram: optionalInstagram,
  website: optionalWebsite,
});

export type InstitutionRegisterValues = z.infer<typeof institutionRegisterSchema>;
