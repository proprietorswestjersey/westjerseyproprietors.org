import { parsePamphlet } from "../content/pamphlet.ts";
import source from "../content/west-jersey-proprietors-reconciled.md?raw";

/** The pamphlet's titles and parts, parsed once at build time. */
export const pamphlet = parsePamphlet(source);
