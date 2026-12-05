// @bun
import {
  usageLine
} from "./intake-p6n6z73f.js";
import {
  Checkpoint,
  resume,
  writeCheckpoint
} from "./intake-ve8z0gec.js";
import {
  systemClock
} from "./intake-jzxzydys.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/checkpoint.ts
import { existsSync } from "fs";
import { join } from "path";
var ARTIFACTS = ["context.json", "evidence.json", "brief.md", "reviews.jsonl", "feedback.jsonl"];
var STEPS = Checkpoint.shape.step.options;
function write(dir, step, io, clock) {
  if (!STEPS.includes(step)) {
    io.stderr(`step must be one of: ${STEPS.join(", ")}`);
    return EXIT.usage;
  }
  const present = ARTIFACTS.filter((f) => existsSync(join(dir, f)));
  const cp = writeCheckpoint(dir, step, present, clock);
  io.stdout(JSON.stringify(cp, null, 2));
  return EXIT.ok;
}
function run(args, io = processIo, clock = systemClock) {
  const [cmd, dir, step] = args;
  try {
    if (cmd === "write" && dir && step)
      return write(dir, step, io, clock);
    if (cmd === "resume" && dir) {
      const r = resume(dir);
      io.stdout(JSON.stringify(r, null, 2));
      return r.status === "ok" || r.status === "empty" ? EXIT.ok : EXIT.fail;
    }
  } catch (e) {
    io.stderr(e.message);
    return EXIT.fail;
  }
  io.stderr(usageLine("checkpoint"));
  return EXIT.usage;
}
main(import.meta, (a) => run(a));
export {
  run
};
