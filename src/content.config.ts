import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Shape only. Links, licenses and SVG files are checked in src/lib/validate.mjs.
const symbols = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/symbols' }),
  schema: z.object({
    name: z.string(),
    aliases: z.array(z.string()).default([]),
    category: z.string(),
    tradition: z.string(),
    era: z.string(),
    tags: z.array(z.string()).default([]),
    meaning: z.string(),
    summary: z.string(),
    order: z.number().optional(),
    details: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    caution: z.string().optional(),
    relations: z.array(z.object({ type: z.string(), target: z.string(), note: z.string() })).default([]),
    sources: z.array(z.object({ title: z.string(), url: z.string() })),
    svg: z.object({
      author: z.string(),
      origin: z.string(),
      license: z.string(),
      licenseUrl: z.string().optional(),
      changes: z.string().optional(),
      // Full-color picture, shown as it is instead of a one-color drawing.
      image: z.string().optional(),
    }),
  }),
});

export const collections = { symbols };
