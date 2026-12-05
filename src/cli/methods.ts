import { selectMethods } from "../methods/select";
import { parseContextFile } from "./context-file";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

export function run(args: readonly string[], io: Io = processIo): number {
  const [path] = args;
  if (!path) {
    io.stderr(usageLine("methods"));
    return EXIT.usage;
  }
  const parsed = parseContextFile(path);
  if (!parsed.ok) {
    io.stderr(`context is not complete; run intake first: ${parsed.error}`);
    return EXIT.fail;
  }
  const plan = selectMethods(parsed.ctx);
  io.stdout(JSON.stringify(plan, null, 2));
  return plan.ok ? EXIT.ok : EXIT.incomplete;
}

main(import.meta, (a) => run(a));
