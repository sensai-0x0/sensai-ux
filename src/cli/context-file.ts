import { readFileSync } from "node:fs";
import { ResearchContext } from "../schemas/context";

export type ParsedContext = { ok: true; ctx: ResearchContext } | { ok: false; error: string };

/** Reads and fully validates a context file; never throws. */
export function parseContextFile(path: string): ParsedContext {
  try {
    const r = ResearchContext.safeParse(JSON.parse(readFileSync(path, "utf8")));
    return r.success
      ? { ok: true, ctx: r.data }
      : { ok: false, error: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
