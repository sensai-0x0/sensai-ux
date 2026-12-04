import { normalize } from "node:path";

const HISTORY = /(?:^|\/)research\/[^/]+\/(?:[^/]+\.jsonl|\.checkpoints(?:\/.*)?)\/?$/;
const PROJECT_OR_ROOT = /(?:^|\/)research(?:\/[^/]+)?\/?$/;

const canonical = (p: string): string =>
  normalize(p.replace(/^['"]|['"]$/g, "")).replace(/\\/g, "/").toLowerCase();

/** Append-only research history: `research/<p>/*.jsonl` and `research/<p>/.checkpoints[/…]`. */
export const isHistoryPath = (p: string): boolean => HISTORY.test(canonical(p));

/** History, or a whole project / the research root (relevant for deletion). */
export const isHistoryOrProject = (p: string): boolean => isHistoryPath(p) || PROJECT_OR_ROOT.test(canonical(p));
