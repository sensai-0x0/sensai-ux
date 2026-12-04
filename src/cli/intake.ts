import { readFileSync } from "node:fs";
import { assessIntake } from "../intake/missing-fields";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

export function run(args: readonly string[], io: Io = processIo): number {
  const [path] = args;
  if (!path) {
    io.stderr(usageLine("intake"));
    return EXIT.usage;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    io.stderr(`cannot read ${path}: ${(e as Error).message}`);
    return EXIT.fail;
  }
  const a = assessIntake(raw);
  io.stdout(JSON.stringify(a, null, 2));
  if (a.errors.length > 0) return EXIT.fail;
  return a.complete ? EXIT.ok : EXIT.incomplete;
}

main(import.meta, (a) => run(a));
