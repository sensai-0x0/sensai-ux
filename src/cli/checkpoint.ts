import { existsSync } from "node:fs";
import { join } from "node:path";
import { Checkpoint } from "../schemas/checkpoint";
import { resume, writeCheckpoint } from "../state/checkpoint";
import { systemClock, type Clock } from "../util/clock";
import { EXIT, main, processIo, type Io } from "./io";

const ARTIFACTS = ["context.json", "evidence.json", "brief.md", "reviews.jsonl", "feedback.jsonl"];
const STEPS = Checkpoint.shape.step.options;

function write(dir: string, step: string, io: Io, clock: Clock): number {
  if (!(STEPS as readonly string[]).includes(step)) {
    io.stderr(`step must be one of: ${STEPS.join(", ")}`);
    return EXIT.usage;
  }
  const present = ARTIFACTS.filter((f) => existsSync(join(dir, f)));
  const cp = writeCheckpoint(dir, step as Checkpoint["step"], present, clock);
  io.stdout(JSON.stringify(cp, null, 2));
  return EXIT.ok;
}

export function run(args: readonly string[], io: Io = processIo, clock: Clock = systemClock): number {
  const [cmd, dir, step] = args;
  try {
    if (cmd === "write" && dir && step) return write(dir, step, io, clock);
    if (cmd === "resume" && dir) {
      const r = resume(dir);
      io.stdout(JSON.stringify(r, null, 2));
      return r.status === "ok" || r.status === "empty" ? EXIT.ok : EXIT.fail;
    }
  } catch (e) {
    io.stderr((e as Error).message);
    return EXIT.fail;
  }
  io.stderr("usage: checkpoint write <dir> <step> | checkpoint resume <dir>");
  return EXIT.usage;
}

main(import.meta, (a) => run(a));
