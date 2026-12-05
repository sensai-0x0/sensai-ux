// @bun
import {
  ResearchContext
} from "./intake-c5v8saj6.js";

// plugin/sensai-ux/src/cli/context-file.ts
import { readFileSync } from "fs";
function parseContextFile(path) {
  try {
    const r = ResearchContext.safeParse(JSON.parse(readFileSync(path, "utf8")));
    return r.success ? { ok: true, ctx: r.data } : { ok: false, error: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

export { parseContextFile };
