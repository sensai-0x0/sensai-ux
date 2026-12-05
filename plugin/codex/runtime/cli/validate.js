// @bun
import {
  formatIssue
} from "./intake-5aw23r8p.js";
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  validateProject
} from "./intake-6dpybd4a.js";
import"./intake-c5v8saj6.js";
import"./intake-chqe4x23.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/validate.ts
function run(args, io = processIo) {
  const [dir] = args;
  if (!dir) {
    io.stderr(usageLine("validate"));
    return EXIT.usage;
  }
  const r = validateProject(dir);
  r.issues.filter((i) => i.severity === "warning").forEach((i) => io.stdout(formatIssue(i)));
  r.issues.filter((i) => i.severity === "error").forEach((i) => io.stderr(formatIssue(i)));
  if (r.ok)
    io.stdout(`OK ${dir}`);
  return r.ok ? EXIT.ok : EXIT.fail;
}
main(import.meta, (a) => run(a));
export {
  run
};
