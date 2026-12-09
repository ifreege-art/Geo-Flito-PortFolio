import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.object({ ja: z.string().optional(), en: z.string().optional() });

// One media item inside a work (= one slide of the carousel).
const media = z.object({
  type: z.enum(['image', 'video']).default('image'),
  // image: image path. video: video file path (mp4/webm) – omit when using `embed`.
  src: z.string().optional(),
  // YouTube / Vimeo URL (watch URL, share URL or embed URL)
  embed: z.string().optional(),
  // poster image for videos
  poster: z.string().optional(),
  // pixel size (or just the aspect ratio) – used to keep the aspect ratio and avoid layout shift
  width: z.number(),
  height: z.number(),
  alt: z.string().optional(),
});

// One file = one work (a group of media shown as a carousel in the lightbox).
const works = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/works' }),
  schema: z.object({
    category: z.enum(['WORKS', 'ILLUSTRATION']),
    subcategory: z.enum(['IMAGE', 'VIDEO']).default('IMAGE'),
    order: z.number().default(0),
    // Optional. Marks a representative piece (used on HOME).
    featured: z.boolean().default(false),
    // Optional. Entries sharing the same `group` are merged into one carousel.
    group: z.string().optional(),
    // Optional. Defaults to the first media item.
    thumbnail: z.object({ src: z.string(), width: z.number(), height: z.number() }).optional(),
    media: z.array(media).min(1),
    // Optional text – never shown unless you decide to use it.
    title: text.optional(),
    year: z.string().optional(),
    description: text.optional(),
  }),
});

export const collections = { works };
