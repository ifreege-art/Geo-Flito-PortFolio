import { getCollection } from 'astro:content';

export type Media = {
  type: 'image' | 'video';
  src?: string;
  embed?: string;
  poster?: string;
  width: number;
  height: number;
  alt?: string;
};

export type Tile = {
  id: string;
  thumb: { src: string; width: number; height: number };
  isVideo: boolean;
  media: Media[];
  featured: boolean;
};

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

/** Returns the tiles of a gallery, sorted by `order`, with `group` entries merged into one carousel. */
export async function getTiles(category: 'WORKS' | 'ILLUSTRATION', sub?: 'IMAGE' | 'VIDEO'): Promise<Tile[]> {
  const all = await getCollection('works');
  const entries = all
    .filter((e) => e.data.category === category && (!sub || e.data.subcategory === sub))
    .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));

  const tiles: Tile[] = [];
  const byGroup = new Map<string, Tile>();
  for (const e of entries) {
    const media: Media[] = e.data.media.map((m) => ({ ...m, embed: m.embed ? toEmbedUrl(m.embed) : undefined }));
    const g = e.data.group;
    if (g && byGroup.has(g)) {
      byGroup.get(g)!.media.push(...media);
      continue;
    }
    const first = media[0];
    const thumb = e.data.thumbnail ?? {
      src: (first.type === 'video' ? first.poster : first.src) ?? '',
      width: first.width,
      height: first.height,
    };
    const tile: Tile = { id: e.id, thumb, isVideo: !e.data.thumbnail && first.type === 'video', media, featured: e.data.featured };
    tiles.push(tile);
    if (g) byGroup.set(g, tile);
  }
  return tiles;
}

export async function getFeatured(category: 'WORKS' | 'ILLUSTRATION'): Promise<Tile[]> {
  return (await getTiles(category)).filter((t) => t.featured);
}
