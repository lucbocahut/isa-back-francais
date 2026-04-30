import { defineCollection, z, reference } from 'astro:content';

const texts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    excerpt_title: z.string().optional(),
    author: z.string(),
    author_dates: z.string().optional(),
    year: z.union([z.number(), z.string()]),
    objet_etude: z.string(),
    parcours: z.string(),
    parcours_inferred: z.boolean().default(false),
    mouvements: z
      .array(
        z.object({
          title: z.string(),
          range: z.string(),
        })
      )
      .min(1),
    themes: z.array(reference('themes')).min(1),
    motifs: z.array(z.string()).default([]),
    original_image: z.string().optional(),
    question_grammaire: z
      .array(
        z.object({
          sentence: z.string(),
          type: z.string(),
        })
      )
      .default([]),
    ouverture: z.array(z.string()).default([]),
    ordre: z.number().default(99),
  }),
});

const themes = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string(),
    color_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    short_description: z.string(),
  }),
});

export const collections = { texts, themes };
