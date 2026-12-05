// @bun
import {
  formatIssue
} from "./intake-5aw23r8p.js";
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  recordReview
} from "./intake-b73ch1kz.js";
import"./intake-6dpybd4a.js";
import"./intake-c5v8saj6.js";
import"./intake-chqe4x23.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/review.ts
import { readFileSync } from "fs";
var readStdinSync = () => readFileSync(0, "utf8");
function run(args, io = processIo, stdin = readStdinSync) {
  const [dir, source] = args;
  if (!dir || !source) {
    io.stderr(usageLine("review"));
    return EXIT.usage;
  }
  let raw;
  try {
    raw = JSON.parse(source === "-" ? stdin() : readFileSync(source, "utf8"));
  } catch (e) {
    io.stderr(`cannot read review from ${source}: ${e.message}`);
    return EXIT.fail;
  }
  const r = recordReview(dir, raw);
  r.issues.forEach((i) => io.stderr(formatIssue(i)));
  if (r.ok)
    io.stdout("review recorded");
  return r.ok ? EXIT.ok : EXIT.fail;
}
main(import.meta, (a) => run(a));
export {
  run
};
