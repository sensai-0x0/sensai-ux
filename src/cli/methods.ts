import { readFileSync } from "node:fs";
import { selectMethods } from "../methods/select";
import { ResearchContext } from "../schemas/context";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

type Parsed = { ok: true; ctx: ResearchContext } | { ok: false; error: string };

function parseContext(path: string): Parsed {
  try {
    const r = ResearchContext.safeParse(JSON.parse(readFileSync(path, "utf8")));
    return r.success
      ? { ok: true, ctx: r.data }
      : { ok: false, error: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function run(args: readonly string[], io: Io = processIo): number {
  const [path] = args;
  if (!path) {
    io.stderr(usageLine("methods"));
    return EXIT.usage;
  }
  const parsed = parseContext(path);
  if (!parsed.ok) {
    io.stderr(`context is not complete; run intake first: ${parsed.error}`);
    return EXIT.fail;
  }
  const plan = selectMethods(parsed.ctx);
  io.stdout(JSON.stringify(plan, null, 2));
  return plan.ok ? EXIT.ok : EXIT.incomplete;
}

main(import.meta, (a) => run(a));
