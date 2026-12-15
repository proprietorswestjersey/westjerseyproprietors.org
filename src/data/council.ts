import { getCollection } from "astro:content";
import type { NavItem } from "./site";

/** Council sections in the pamphlet's order. */
export async function councilSections() {
  const sections = await getCollection("council");
  return sections.toSorted((a, b) => a.data.order - b.data.order);
}

export function councilNav(sections: Awaited<ReturnType<typeof councilSections>>): NavItem[] {
  return sections.map((s) => ({ href: `/council/${s.id}`, label: s.data.label }));
}

/** One line on each section, for the Council overview. */
export const councilSummaries: Readonly<Record<string, string>> = {
  history: "How the colony and its proprietors came to be, from 1497 to 1814.",
  elections: "Where and when the proprietors elect the council each April.",
  duties: "The council’s officers, and what it decides for the proprietors.",
  "surveyor-general": "The council’s surveyor, and the Surveyors General from 1688.",
  propriety: "What a share in West Jersey is, and who may vote.",
  "east-west-line": "The long dispute over the line between East and West Jersey.",
  "land-titles": "How land that has never been granted gets its original title.",
};
