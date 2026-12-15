import { z } from "astro/zod";
import data from "./resources.json";

const article = z.object({
  /** ISO date of the issue. */
  date: z.iso.date(),
  /** Page in the printed paper, where known. */
  page: z.number().int().positive().optional(),
  href: z.url(),
  /** Headline, where known. */
  title: z.string().optional(),
});

const link = z.object({
  href: z.url(),
  title: z.string(),
  description: z.string(),
});

/**
 * Resources are edited in the CMS (`public/admin/config.yml`), so the JSON is
 * checked here and a bad edit fails the build instead of the page.
 */
const resources = z
  .object({ nyt: z.array(article), teaching: z.array(link), related: z.array(link) })
  .parse(data);

export type Article = z.infer<typeof article>;
export type Link = z.infer<typeof link>;

/** New York Times coverage of the proprietors, oldest first. */
export const nytArticles: readonly Article[] = resources.nyt.toSorted((a, b) =>
  a.date.localeCompare(b.date),
);

export const teaching: readonly Link[] = resources.teaching;

export const related: readonly Link[] = resources.related;
