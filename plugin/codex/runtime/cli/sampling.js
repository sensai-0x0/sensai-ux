// @bun
import {
  parseContextFile
} from "./intake-1bc7r4hf.js";
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  planSampling
} from "./intake-1hcedx6p.js";
import"./intake-y0jpvn7c.js";
import"./intake-xvqkhrrd.js";
import"./intake-c5v8saj6.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/sampling.ts
function run(args, io = processIo) {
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
export {
  run
};
