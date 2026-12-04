import { validateProject } from "../validate/project";
import { formatIssue } from "./format";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

export function run(args: readonly string[], io: Io = processIo): number {
  const [dir] = args;
  if (!dir) {
    io.stderr(usageLine("validate"));
    return EXIT.usage;
  }
  const r = validateProject(dir);
  r.issues.filter((i) => i.severity === "warning").forEach((i) => io.stdout(formatIssue(i)));
  r.issues.filter((i) => i.severity === "error").forEach((i) => io.stderr(formatIssue(i)));
  if (r.ok) io.stdout(`OK ${dir}`);
  return r.ok ? EXIT.ok : EXIT.fail;
}

main(import.meta, (a) => run(a));
