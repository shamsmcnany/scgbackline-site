import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// One entry per rental product. `id` is the URL slug AND the Booqable product ID.
const products = defineCollection({
  loader: file('src/data/products.json'),
  schema: z.object({
    name: z.string(),
    collection: z.enum(['dj-equipment', 'pro-audio', 'lighting-and-effects', 'accessories']),
    title: z.string(),
    metaDescription: z.string().max(160),
    summary: z.string(),
    body: z.array(z.string()),
    features: z.array(z.string()),
    includes: z.array(z.string()),
    idealFor: z.string(),
    notes: z.array(z.string()),
    related: z.array(z.string()),
    bundle: z.boolean(),
    /** true when the copy was drafted by Claude rather than taken from the old site; does not hide the product */
    draft: z.boolean(),
    needsReview: z.boolean(),
  }),
});

export const collections = { products };
