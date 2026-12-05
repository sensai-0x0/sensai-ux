// @bun
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  assessIntake
} from "./intake-xvqkhrrd.js";
import"./intake-c5v8saj6.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/intake.ts
import { readFileSync } from "fs";
function run(args, io = processIo) {
  const [path] = args;
  if (!path) {
    io.stderr(usageLine("intake"));
    return EXIT.usage;
  }
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    io.stderr(`cannot read ${path}: ${e.message}`);
    return EXIT.fail;
  }
  const a = assessIntake(raw);
  io.stdout(JSON.stringify(a, null, 2));
  if (a.errors.length > 0)
    return EXIT.fail;
  return a.complete ? EXIT.ok : EXIT.incomplete;
}
main(import.meta, (a) => run(a));
export {
  run
};
