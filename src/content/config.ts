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
    texte_chapeau: z.string().optional(),
    texte: z.string(),
    texte_notes: z.array(z.string()).default([]),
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

const quizzes = defineCollection({
  type: 'data',
  schema: z.object({
    text_slug: z.string().optional(),
    kind: z.enum(['procedes', 'lecture', 'transversal']),
    label: z.string().optional(),
    questions: z
      .array(
        z.object({
          prompt: z.string(),
          options: z.array(z.string()).length(3),
          answer: z.number().int().min(0).max(2),
          explanation: z.string().optional(),
        })
      )
      .min(1),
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

const notions = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string(),
    category: z.enum([
      'figure-de-style',
      'registre',
      'grammaire-temps-modes',
      'grammaire-syntaxe',
      'narration',
      'genre-mouvement',
      'poesie',
      'theatre',
    ]),
    short_definition: z.string(),
    see_also: z.array(z.string()).default([]),
  }),
});

export const collections = { texts, themes, notions, quizzes };
