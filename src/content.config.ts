import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.object({ ja: z.string().optional(), en: z.string().optional() });

// One file = one work (a group). Several images / videos become a carousel in the lightbox.
// No detail pages are generated. Title / year / description are optional and never shown automatically.
const works = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      id: z.string().optional(),
      category: z.enum(['WORKS', 'ILLUSTRATION']),
      subcategory: z.enum(['IMAGE', 'VIDEO']).default('IMAGE'),
      order: z.number().default(100),
      // Entries sharing the same group name are merged into one carousel.
      group: z.string().optional(),
      // true = kept in the repository but not published
      draft: z.boolean().default(false),
      // Optional. Defaults to the first image (or the first video's poster).
      thumbnail: image().optional(),
      // Images, in display order. Multiple files can be uploaded at once.
      images: z.array(image()).default([]),
      // Videos are shown after the images: YouTube / Vimeo URL or an uploaded file.
      videos: z
        .array(
          z.object({
            embed: z.string().optional(),
            file: z.string().optional(),
            poster: image().optional(),
            aspect: z.enum(['16:9', '9:16', '4:3', '3:4', '1:1']).default('16:9'),
          }),
        )
        .default([]),
      title: text.optional(),
      year: z.string().optional(),
      description: text.optional(),
    }),
});

const video = z.object({
  embed: z.string().optional(),
  file: z.string().optional(),
  aspect: z.enum(['16:9', '9:16', '4:3', '3:4', '1:1']).default('16:9'),
});

// WORKS: one file holding an ordered list of projects (drag to reorder in the CMS).
// A project owns its images / videos; there are no per-project pages – the WORKS page switches the gallery.
const projects = defineCollection({
  loader: glob({ pattern: 'projects.json', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      // id of the project shown first. Falls back to the first published project.
      initial: z.string().optional(),
      projects: z
        .array(
          z.object({
            id: z.string(),
            name: z.string(),
            name_en: z.string().optional(),
            draft: z.boolean().default(false),
            thumbnail: image().optional(),
            images: z.array(image()).default([]),
            videos: z.array(video.extend({ poster: image().optional() })).default([]),
          }),
        )
        .default([]),
    }),
});

const home = defineCollection({
  loader: glob({ pattern: 'home.json', base: './src/content/settings' }),
  schema: ({ image }) => z.object({ hero: image(), alt: z.string().optional() }),
});

const profile = defineCollection({
  loader: glob({ pattern: 'profile.json', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      email: z.string(),
      description: text,
      bio: text,
      portrait: image().optional(),
      sns: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
      tools: z.array(z.string()).default([]),
    }),
});

export const collections = { works, projects, home, profile };
