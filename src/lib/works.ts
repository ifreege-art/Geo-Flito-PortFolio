import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export type Slide = {
  type: 'image' | 'video';
  src?: string; // image URL or video file URL
  embed?: string;
  poster?: string;
  width: number;
  height: number;
};

export type Tile = {
  id: string;
  thumb: ImageMetadata | null;
  width: number;
  height: number;
  isVideo: boolean; // thumbnail comes from a video -> show a play mark
  slides: Slide[];
};

const ASPECT: Record<string, [number, number]> = { '16:9': [1920, 1080], '9:16': [1080, 1920], '4:3': [1600, 1200], '3:4': [1200, 1600], '1:1': [1400, 1400] };

/** YouTube / Vimeo URL -> privacy friendly embed URL (no autoplay). */
export function toEmbedUrl(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?rel=0`;
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      if (u.pathname.startsWith('/embed/')) return `https://www.youtube-nocookie.com${u.pathname}?rel=0`;
      if (u.pathname.startsWith('/shorts/')) return `https://www.youtube-nocookie.com/embed/${u.pathname.split('/')[2]}?rel=0`;
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube-nocookie.com/embed/${v}?rel=0`;
    }
    if (host === 'vimeo.com') return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean)[0]}`;
    if (host === 'player.vimeo.com') return url;
  } catch {}
  return url;
}

/** Large (lightbox) version of an image: WebP, max 2200px wide. SVG is passed through. */
export async function large(meta: ImageMetadata) {
  if (meta.format === 'svg') return { src: meta.src, width: meta.width, height: meta.height };
  const r = await getImage({ src: meta, width: Math.min(meta.width, 2200), format: 'webp' });
  return { src: r.src, width: Number(r.attributes.width ?? meta.width), height: Number(r.attributes.height ?? meta.height) };
}


type VideoData = { embed?: string; file?: string; poster?: ImageMetadata; aspect: string };

/** Lightbox slides: images first (in order), then videos. */
export async function buildSlides(images: ImageMetadata[], videos: VideoData[]): Promise<Slide[]> {
  const slides: Slide[] = [];
  for (const img of images) slides.push({ type: 'image', ...(await large(img)) });
  for (const v of videos) {
    const [aw, ah] = v.poster ? [v.poster.width, v.poster.height] : ASPECT[v.aspect];
    slides.push({
      type: 'video',
      src: v.file,
      embed: v.embed ? toEmbedUrl(v.embed) : undefined,
      poster: v.poster ? (await large(v.poster)).src : undefined,
      width: aw,
      height: ah,
    });
  }
  return slides;
}

/** Tiles of a gallery sorted by `order`; `draft` entries are skipped, `group` entries are merged into one carousel. */
export async function getTiles(category: 'WORKS' | 'ILLUSTRATION', sub?: 'IMAGE' | 'VIDEO'): Promise<Tile[]> {
  const entries = (await getCollection('works'))
    .filter((e) => !e.data.draft && e.data.category === category && (!sub || e.data.subcategory === sub))
    .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));

  const tiles: Tile[] = [];
  const byGroup = new Map<string, Tile>();
  for (const e of entries) {
    const d = e.data;
    const slides = await buildSlides(d.images, d.videos);
    if (!slides.length) continue;

    const g = d.group;
    if (g && byGroup.has(g)) {
      byGroup.get(g)!.slides.push(...slides);
      continue;
    }
    const thumb = d.thumbnail ?? d.images[0] ?? d.videos.find((v) => v.poster)?.poster ?? null;
    const tile: Tile = {
      id: e.id,
      thumb,
      width: thumb?.width ?? slides[0].width,
      height: thumb?.height ?? slides[0].height,
      isVideo: !d.thumbnail && !d.images.length,
      slides,
    };
    tiles.push(tile);
    if (g) byGroup.set(g, tile);
  }
  return tiles;
}
