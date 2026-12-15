import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const config = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/config' }),
  schema: z.object({
    nombre: z.string(),
    titulo: z.string(),
    descripcion: z.string(),
    mail: z.string(),
    whatsapp: z.object({ visible: z.string(), numero: z.string() }),
    instagram: z.object({ visible: z.string(), url: z.string() }),
    linkedin: z.object({ visible: z.string(), url: z.string() }),
    mensajes: z.object({ hola: z.string(), planes: z.string() }),
    rubros: z.array(z.string()),
  }),
});

export const collections = { config };
