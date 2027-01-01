import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categoryIds } from './data/categories';
import { countryCodes } from './data/countries';

/** One JSON file per app. The filename is the app's permanent ID. */
const apps = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/apps' }),
  schema: z.strictObject({
    name: z.string().min(1),
    /** The official website. */
    url: z.url({ protocol: /^https$/ }),
    /** Official listings only: check the developer's name, as copycat apps are common. */
    stores: z.strictObject({
      ios: z.number().int().positive().optional(),
      android: z.string().regex(/^\w+(\.\w+)+$/).optional(),
    }),
    /** Whether it can be used in a web browser. */
    web: z.boolean(),
    summary: z.string().min(20).max(120),
    /** Finishes the sentence "Best for…". Our opinion, never the app maker's. */
    bestFor: z.string().min(10).max(70),
    /** The first category decides the icon on the card. */
    categories: z.array(z.enum(categoryIds)).min(1),
    countries: z.union([z.literal('worldwide'), z.array(z.enum(countryCodes)).min(1)]),
    /** extra = free with paid upgrades; pay = you pay for what you book or use. */
    cost: z.enum(['free', 'extra', 'pay']),
    offline: z.enum(['yes', 'paid', 'no']),
    /** Extra words people may search for that aren't on the card. */
    keywords: z.string().optional(),
    /** When someone last confirmed the store listings or website. */
    checked: z.iso.date(),
  }),
});

export const collections = { apps };
