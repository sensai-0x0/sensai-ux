// @bun
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  appendFeedback
} from "./intake-jmj8cyr1.js";
import"./intake-chqe4x23.js";
import {
  systemClock
} from "./intake-jzxzydys.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/feedback.ts
import { join } from "path";
var FEEDBACK_FILE = "feedback.jsonl";
function run(args, io = processIo, clock = systemClock) {
  const [dir, json] = args;
  if (!dir || !json) {
    io.stderr(usageLine("feedback"));
    return EXIT.usage;
  }
  try {
    const ev = appendFeedback(join(dir, FEEDBACK_FILE), JSON.parse(json), clock);
    io.stdout(`recorded ${ev.id}`);
    return EXIT.ok;
  } catch (e) {
    io.stderr(e.message);
    return EXIT.fail;
  }
}
main(import.meta, (a) => run(a));
export {
  run,
  FEEDBACK_FILE
};
