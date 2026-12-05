import { planSampling } from "../sampling/plan";
import { parseContextFile } from "./context-file";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

/** Prints the sampling plan. Exit 3 while the plan has questions for the user (asks). */
export function run(args: readonly string[], io: Io = processIo): number {
  const [path] = args;
  if (!path) {
    io.stderr(usageLine("sampling"));
    return EXIT.usage;
  }
  const parsed = parseContextFile(path);
  if (!parsed.ok) {
    io.stderr(`context is not complete; run intake first: ${parsed.error}`);
    return EXIT.fail;
  }
  const plan = planSampling(parsed.ctx);
  io.stdout(JSON.stringify(plan, null, 2));
  if (!plan.ok) {
    if ("error" in plan) {
      io.stderr(plan.error);
      return EXIT.fail;
    }
    return EXIT.incomplete;
  }
  return plan.asks.length > 0 ? EXIT.incomplete : EXIT.ok;
}

main(import.meta, (a) => run(a));
