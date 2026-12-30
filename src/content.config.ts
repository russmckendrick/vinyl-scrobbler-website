import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
  /** The parts of the docs page, in the order of their file names. */
  docs: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/docs' }),
    schema: z.object({
      title: z.string(),
      /** One of the app's windows to show beside it, and what is in it. */
      window: z.string().optional(),
      alt: z.string().optional(),
    }),
  }),
};
