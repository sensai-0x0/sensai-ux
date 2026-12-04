import { readFileSync } from "node:fs";
import { recordReview } from "../review/guard";
import { formatIssue } from "./format";
import { EXIT, main, processIo, type Io } from "./io";

export function run(args: readonly string[], io: Io = processIo): number {
  const [dir, reviewPath] = args;
  if (!dir || !reviewPath) {
    io.stderr("usage: review <research/project-dir> <review.json>");
    return EXIT.usage;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(reviewPath, "utf8"));
  } catch (e) {
    io.stderr(`cannot read ${reviewPath}: ${(e as Error).message}`);
    return EXIT.fail;
  }
  const r = recordReview(dir, raw);
  r.issues.forEach((i) => io.stderr(formatIssue(i)));
  if (r.ok) io.stdout("review recorded");
  return r.ok ? EXIT.ok : EXIT.fail;
}

main(import.meta, (a) => run(a));
