import { getCollection } from "astro:content";
import type { NavItem } from "./site";

/** Council sections in the pamphlet's order. */
export async function councilSections() {
  const sections = await getCollection("council");
  return sections.toSorted((a, b) => a.data.order - b.data.order);
}

export function councilNav(sections: Awaited<ReturnType<typeof councilSections>>): NavItem[] {
  return [
    { href: "/council", label: "All of the council" },
    ...sections.map((s) => ({ href: `/council/${s.id}`, label: s.data.label })),
  ];
}
