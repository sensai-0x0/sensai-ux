import { readFileSync } from "node:fs";
import { selectMethods } from "../methods/select";
import { ResearchContext } from "../schemas/context";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

export function run(args: readonly string[], io: Io = processIo): number {
  const [path] = args;
  if (!path) {
    io.stderr(usageLine("methods"));
    return EXIT.usage;
  }
  let ctx: ResearchContext;
  try {
    const r = ResearchContext.safeParse(JSON.parse(readFileSync(path, "utf8")));
    if (!r.success) throw new Error(r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    ctx = r.data;
  } catch (e) {
    io.stderr(`context is not complete; run intake first: ${(e as Error).message}`);
    return EXIT.fail;
  }
  const plan = selectMethods(ctx);
  io.stdout(JSON.stringify(plan, null, 2));
  return plan.ok ? EXIT.ok : EXIT.incomplete;
}

main(import.meta, (a) => run(a));
