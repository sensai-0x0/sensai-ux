import { readFileSync } from "node:fs";
import { recordReview } from "../review/guard";
import { formatIssue } from "./format";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

const readStdinSync = (): string => readFileSync(0, "utf8");

/** `review <dir> <review.json>` or `review <dir> -` (JSON on stdin, so read-only reviewers need no Write tool). */
export function run(args: readonly string[], io: Io = processIo, stdin: () => string = readStdinSync): number {
  const [dir, source] = args;
  if (!dir || !source) {
    io.stderr(usageLine("review"));
    return EXIT.usage;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(source === "-" ? stdin() : readFileSync(source, "utf8"));
  } catch (e) {
    io.stderr(`cannot read review from ${source}: ${(e as Error).message}`);
    return EXIT.fail;
  }
  const r = recordReview(dir, raw);
  r.issues.forEach((i) => io.stderr(formatIssue(i)));
  if (r.ok) io.stdout("review recorded");
  return r.ok ? EXIT.ok : EXIT.fail;
}

main(import.meta, (a) => run(a));
