import { defineCollection } from "astro:content";
import type { Loader, LoaderContext } from "astro/loaders";
import { z } from "astro/zod";
import { parsePamphlet, type Pamphlet } from "./content/pamphlet.ts";
import source from "./content/west-jersey-proprietors-reconciled.md?raw";

interface Entry {
  readonly id: string;
  readonly data: Record<string, unknown>;
  readonly body: string;
}

/**
 * Loads one collection's entries straight from the reconciled pamphlet, so
 * the Markdown file stays the only copy of the text.
 */
function pamphletLoader(name: string, entries: (pamphlet: Pamphlet) => readonly Entry[]): Loader {
  return {
    name: `pamphlet-${name}`,
    async load(context: LoaderContext) {
      context.store.clear();
      for (const { id, data, body } of entries(parsePamphlet(source))) {
        context.store.set({
          id,
          data: await context.parseData({ id, data }),
          body,
          rendered: await context.renderMarkdown(body),
          digest: context.generateDigest(body),
        });
      }
    },
  };
}

/** Drops sentences that refer to the printed booklet, which the site does not mention. */
function withoutBooklet(text: string): string {
  return text.replace(/\s*[^.?!]*\bbooklet\b[^.?!]*[.?!]/g, "");
}

const council = defineCollection({
  loader: pamphletLoader("council", (p) =>
    p.council.map(({ slug, label, title, order, body }) => ({
      id: slug,
      data: { label, title, order },
      body: withoutBooklet(body),
    })),
  ),
  schema: z.object({ label: z.string(), title: z.string(), order: z.number() }),
});

const chapters = defineCollection({
  loader: pamphletLoader("chapters", (p) =>
    p.concessions.chapters.map(({ number, part, body }) => ({
      id: `chapter-${number}`,
      data: { number, part },
      body,
    })),
  ),
  schema: z.object({ number: z.number().int(), part: z.number().int() }),
});

/** The pamphlet's opening question, for Home and The Council. */
const pamphlet = defineCollection({
  loader: pamphletLoader("text", (p) => [{ id: "intro", data: {}, body: withoutBooklet(p.intro) }]),
  schema: z.object({}),
});

export const collections = { council, chapters, pamphlet };
