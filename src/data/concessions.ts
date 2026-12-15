import { getCollection } from "astro:content";
import type { NavGroup } from "../components/SectionNav.astro";
import { pamphlet } from "./pamphlet";

export const { parts, title, subtitle } = pamphlet.concessions;

export const chapterHref = (number: number) => `/concessions/chapter-${number}`;

/** Chapters in order. */
export async function chapters() {
  const entries = await getCollection("chapters");
  return entries.toSorted((a, b) => a.data.number - b.data.number);
}

/** Chapter numbers grouped by part, for the sidebar. */
export const chapterNav: readonly NavGroup[] = parts.map((part) => ({
  title: part.title,
  items: Array.from({ length: part.last - part.first + 1 }, (_, i) => ({
    href: chapterHref(part.first + i),
    label: String(part.first + i),
  })),
}));
