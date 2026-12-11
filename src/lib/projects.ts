import { getEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { buildSlides, type Slide } from './works';

/** One gallery item of a project (an image, or a video poster). */
export type Item = { thumb: ImageMetadata | null; width: number; height: number; isVideo: boolean };

export type Project = {
  id: string;
  name: string;
  nameEn: string;
  cover: { src: string; width: number; height: number } | null; // small image used in the project menu
  items: Item[];
  slides: Slide[]; // same order as items: the lightbox carousel
};

/** Published projects in CMS order + the id to show first. */
export async function getProjects(): Promise<{ projects: Project[]; initial: string }> {
  const data = (await getEntry('projects', 'projects'))?.data;
  const projects: Project[] = [];
  for (const p of data?.projects ?? []) {
    if (p.draft) continue;
    const slides = await buildSlides(p.images, p.videos);
    if (!slides.length) continue;
    const items: Item[] = [
      ...p.images.map((m) => ({ thumb: m, width: m.width, height: m.height, isVideo: false })),
      ...p.videos.map((v, i) => {
        const s = slides[p.images.length + i];
        return { thumb: v.poster ?? null, width: s.width, height: s.height, isVideo: true };
      }),
    ];
    const coverMeta = p.thumbnail ?? p.images[0] ?? p.videos.find((v) => v.poster)?.poster ?? null;
    const cover = coverMeta
      ? await getImage({ src: coverMeta, width: 96, format: coverMeta.format === 'svg' ? 'svg' : 'webp' }).then((r) => ({ src: r.src, width: Number(r.attributes.width), height: Number(r.attributes.height) }))
      : null;
    projects.push({
      id: p.id,
      name: p.name,
      nameEn: p.name_en || p.name,
      cover,
      items,
      slides,
    });
  }
  const initial = projects.find((p) => p.id === data?.initial)?.id ?? projects[0]?.id ?? '';
  return { projects, initial };
}
