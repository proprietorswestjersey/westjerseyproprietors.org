import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { councilPages, parsePamphlet } from "./pamphlet.ts";

const source = readFileSync(
  new URL("west-jersey-proprietors-reconciled.md", import.meta.url),
  "utf8",
);
const pamphlet = parsePamphlet(source);

/** Counts each word, ignoring Markdown syntax and link targets. */
function words(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  const plain = text.replace(/<a id="[^"]*"><\/a>/g, "").replace(/\]\([^)]*\)/g, "]");
  for (const word of plain.match(/[\p{L}\p{N}’']+/gu) ?? []) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}

describe("parsePamphlet", () => {
  it("keeps every word of the pamphlet", () => {
    // Navigation the site replaces: the contents list, the chapter link line,
    // the Contents and Notes headings, and the note anchors.
    const expected = source
      .split("\n")
      .filter(
        (line) =>
          !line.startsWith("- [") &&
          !line.startsWith("**Chapters:**") &&
          line !== "## Contents" &&
          line !== "## Notes",
      )
      .join("\n")
      .replace(/^#+ /gm, "")
      .replace(/^> \*\*Transcription note:\*\*/m, "")
      .replace(/^(\d+)\. /gm, "$1 ");

    const { concessions } = pamphlet;
    const actual = [
      pamphlet.title,
      pamphlet.imprint,
      pamphlet.transcriptionNote,
      pamphlet.intro,
      ...pamphlet.council.flatMap((s) => [s.title, s.body]),
      concessions.title,
      concessions.subtitle,
      ...concessions.parts.map((p) => p.title),
      ...concessions.chapters.flatMap((c) => [`Chapter ${c.number}`, c.body]),
    ]
      .join("\n")
      .replace(/^#+ /gm, "")
      .replace(/\[\^(\d+)\]: /g, "$1 ")
      .replace(/\[\^(\d+)\]/g, " $1");

    assert.deepEqual(words(actual), words(expected));
  });

  it("finds every Council section in order", () => {
    assert.deepEqual(
      pamphlet.council.map((s) => s.slug),
      councilPages.map((p) => p.slug),
    );
  });

  it("finds 44 chapters in three parts", () => {
    const { chapters, parts } = pamphlet.concessions;
    assert.deepEqual(
      chapters.map((c) => c.number),
      Array.from({ length: 44 }, (_, i) => i + 1),
    );
    assert.deepEqual(
      parts.map((p) => [p.first, p.last]),
      [
        [1, 12],
        [13, 31],
        [32, 44],
      ],
    );
  });

  it("turns all ten note references into footnotes on History", () => {
    const history = pamphlet.council.find((s) => s.slug === "history")!;
    for (let n = 1; n <= 10; n += 1) {
      assert.ok(history.body.includes(`[^${n}]:`), `note ${n}`);
    }
    assert.ok(!history.body.includes("#note-"));
  });

  it("links the Province Line reference to its page", () => {
    const history = pamphlet.council.find((s) => s.slug === "history")!;
    assert.ok(history.body.includes("[Province Line](/council/east-west-line)"));
  });
});
