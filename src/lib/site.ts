import { getEntry } from 'astro:content';

export const nav = [
  { key: 'home', en: 'HOME', ja: 'HOME' },
  { key: 'works', en: 'WORKS', ja: 'WORKS' },
  { key: 'illustration', en: 'ILLUSTRATION', ja: 'ILLUSTRATION' },
  { key: 'about', en: 'ABOUT', ja: 'ABOUT' },
] as const;

export const navHref = (key: string, current: string) =>
  key === 'home' ? '/' : key === 'about' ? (current === 'home' ? '#about' : '/#about') : `/${key}`;

/** Editable from the CMS: src/content/settings/profile.json */
export async function getProfile() {
  return (await getEntry('profile', 'profile'))!.data;
}
export async function getHome() {
  return (await getEntry('home', 'home'))!.data;
}
