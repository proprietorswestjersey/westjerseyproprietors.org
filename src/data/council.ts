import { getCollection } from "astro:content";
import { z } from "astro/zod";
import summaries from "./council.json";
import type { NavItem } from "./site";

/** Council sections in the pamphlet's order. */
export async function councilSections() {
  const sections = await getCollection("council");
  return sections.toSorted((a, b) => a.data.order - b.data.order);
}

export function councilNav(sections: Awaited<ReturnType<typeof councilSections>>): NavItem[] {
  return sections.map((s) => ({ href: `/council/${s.id}`, label: s.data.label }));
}

/** One line on each section, for the Council overview. Edited in the CMS. */
export const councilSummaries: Readonly<Record<string, string>> = z
  .record(z.string(), z.string())
  .parse(summaries);
