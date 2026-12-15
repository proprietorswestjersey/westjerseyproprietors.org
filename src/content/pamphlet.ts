/**
 * Splits the reconciled 1964 pamphlet into the site's pages.
 *
 * The reconciled Markdown is the single source of the pamphlet text. This
 * module only cuts it into sections and rewrites in-page links and note
 * references for the web; it never changes the pamphlet's words or spelling.
 * `pamphlet.test.ts` checks that every word survives the split.
 */

export interface CouncilSection {
  /** URL slug under /council. */
  readonly slug: string;
  /** Short label for navigation. */
  readonly label: string;
  /** The pamphlet's heading. */
  readonly title: string;
  readonly order: number;
  /** Markdown body, with headings one level up so a page can start at h2. */
  readonly body: string;
}

export interface ConcessionsPart {
  readonly number: number;
  readonly title: string;
  readonly first: number;
  readonly last: number;
}

export interface Chapter {
  readonly number: number;
  readonly part: number;
  readonly body: string;
}

export interface Pamphlet {
  readonly title: string;
  readonly imprint: string;
  readonly transcriptionNote: string;
  /** The opening question the pamphlet sets out to answer. */
  readonly intro: string;
  readonly council: readonly CouncilSection[];
  readonly concessions: {
    readonly title: string;
    readonly subtitle: string;
    readonly parts: readonly ConcessionsPart[];
    readonly chapters: readonly Chapter[];
  };
}

/** Pamphlet heading → page under /council, in the pamphlet's order. */
export const councilPages = [
  { heading: "Historical chronology", slug: "history", label: "History" },
  {
    heading: "Election of Council, West Jersey Proprietors",
    slug: "elections",
    label: "Elections",
  },
  {
    heading: "Duties and functions of the Council",
    slug: "duties",
    label: "Duties and functions",
  },
  {
    heading: "The Surveyor General",
    slug: "surveyor-general",
    label: "Surveyor General",
  },
  { heading: "A propriety", slug: "propriety", label: "Propriety" },
  {
    heading: "The East-West Jersey line",
    slug: "east-west-line",
    label: "East-West Jersey line",
  },
  {
    heading: "Basis of original title to lands",
    slug: "land-titles",
    label: "Land titles",
  },
] as const;

interface Block {
  readonly heading: string;
  readonly lines: string[];
}

/** Splits lines into blocks at headings of exactly `level`. */
function splitAt(lines: readonly string[], level: number): [string[], Block[]] {
  const marker = `${"#".repeat(level)} `;
  const before: string[] = [];
  const blocks: Block[] = [];
  for (const line of lines) {
    if (line.startsWith(marker)) {
      blocks.push({ heading: line.slice(marker.length).trim(), lines: [] });
    } else if (blocks.length === 0) {
      before.push(line);
    } else {
      blocks.at(-1)!.lines.push(line);
    }
  }
  return [before, blocks];
}

function trimBlank(lines: readonly string[]): string {
  return lines.join("\n").trim();
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p !== "");
}

/** Raises every heading in `markdown` by `levels`, e.g. ### to ##. */
function raiseHeadings(markdown: string, levels: number): string {
  return markdown.replace(/^(#{2,6}) /gm, (_, hashes: string) => `${hashes.slice(levels)} `);
}

function need<T>(value: T | undefined, what: string): T {
  if (value === undefined) {
    throw new Error(`Pamphlet: missing ${what}`);
  }
  return value;
}

/** Parses the numbered notes into note number → text. */
function parseNotes(lines: readonly string[]): Map<number, string> {
  const notes = new Map<number, string>();
  for (const line of lines) {
    const match = /^(\d+)\. (.+)$/.exec(line);
    if (match) {
      notes.set(Number(match[1]), match[2]!.trim());
    }
  }
  return notes;
}

/** Turns `[1](#note-1)` references into footnotes, with their notes appended. */
function withFootnotes(markdown: string, notes: ReadonlyMap<number, string>): string {
  const cited: number[] = [];
  const body = markdown.replace(/\[(\d+)\]\(#note-\1\)/g, (_, n: string) => {
    cited.push(Number(n));
    return `[^${n}]`;
  });
  if (cited.length === 0) {
    return body;
  }
  const definitions = cited.map((n) => `[^${n}]: ${need(notes.get(n), `note ${n}`)}`);
  return `${body}\n\n${definitions.join("\n\n")}`;
}

/** Points in-pamphlet section links at their pages. */
function withPageLinks(markdown: string): string {
  return markdown.replace(/\]\(#([a-z0-9-]+)\)/g, (link, anchor: string) => {
    const page = councilPages.find((p) => slugify(p.heading) === anchor);
    return page ? `](/council/${page.slug})` : link;
  });
}

/** GitHub-style heading anchor. */
export function slugify(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function parsePamphlet(source: string): Pamphlet {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const titleLine = need(
    lines.find((l) => l.startsWith("# ")),
    "title",
  );
  const [front, sections] = splitAt(lines.slice(lines.indexOf(titleLine) + 1), 2);
  const section = (heading: string) =>
    need(
      sections.find((s) => s.heading === heading),
      `section “${heading}”`,
    );

  // Front matter: imprint line, then the transcription note.
  const frontParagraphs = paragraphs(trimBlank(front));
  const imprint = need(frontParagraphs[0], "imprint").replace(/^\*(.+)\*$/, "$1");
  const transcriptionNote = need(frontParagraphs[1], "transcription note")
    .replace(/^> ?/gm, "")
    .replace(/^\*\*Transcription note:\*\* /, "");

  // The Contents list is navigation; the two paragraphs after it open the text.
  const contents = paragraphs(trimBlank(section("Contents").lines)).filter(
    (p) => !p.startsWith("- ["),
  );
  const intro = need(contents[0], "opening question");
  const chronologyLead = need(contents[1], "chronology lead");

  const notes = parseNotes(section("Notes").lines);

  const council = councilPages.map((page, order) => {
    let body = trimBlank(section(page.heading).lines);
    if (page.slug === "history") {
      body = `${chronologyLead}\n\n${body}`;
    }
    return {
      slug: page.slug,
      label: page.label,
      title: page.heading,
      order,
      body: withFootnotes(withPageLinks(raiseHeadings(body, 1)), notes),
    };
  });

  // Concessions: subtitle, a chapter link line (navigation), then three parts.
  const concessions = section("The Concessions and Agreements");
  const [concessionsFront, partBlocks] = splitAt(concessions.lines, 3);
  const subtitle = need(
    paragraphs(trimBlank(concessionsFront)).find((p) => /^\*[^*]/.test(p)),
    "Concessions subtitle",
  ).replace(/^\*(.+)\*$/, "$1");

  const parts: ConcessionsPart[] = [];
  const chapters: Chapter[] = [];
  partBlocks.forEach((block, index) => {
    const [, chapterBlocks] = splitAt(block.lines, 4);
    const numbers: number[] = [];
    for (const chapter of chapterBlocks) {
      const number = Number(
        need(
          /^Chapter (\d+)$/.exec(chapter.heading)?.[1],
          `chapter number in “${chapter.heading}”`,
        ),
      );
      numbers.push(number);
      chapters.push({ number, part: index + 1, body: trimBlank(chapter.lines) });
    }
    parts.push({
      number: index + 1,
      title: block.heading,
      first: Math.min(...numbers),
      last: Math.max(...numbers),
    });
  });

  return {
    title: titleLine.slice(2).trim(),
    imprint,
    transcriptionNote,
    intro,
    council,
    concessions: { title: concessions.heading, subtitle, parts, chapters },
  };
}
