// @bun
import {
  parseContextFile
} from "./intake-1bc7r4hf.js";
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  selectMethods
} from "./intake-y0jpvn7c.js";
import"./intake-xvqkhrrd.js";
import"./intake-c5v8saj6.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/methods.ts
function run(args, io = processIo) {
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
export {
  run
};
