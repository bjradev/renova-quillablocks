import { z } from 'zod';

export const socialPostSchema = z.object({
  fileIds: z
    .array(z.uuid())
    .min(1, 'Elige al menos una foto')
    .max(10, 'Instagram acepta hasta 10 fotos'),
  caption: z
    .string()
    .trim()
    .min(1, 'Escribe el texto de la publicación')
    .max(2200, 'Instagram acepta hasta 2.200 caracteres'),
  consent: z.literal(true, 'Confirma que puedes publicar estas fotos'),
});
export type SocialPostDto = z.infer<typeof socialPostSchema>;
