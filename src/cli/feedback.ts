import { join } from "node:path";
import { appendFeedback } from "../feedback/capture";
import { systemClock, type Clock } from "../util/clock";
import { EXIT, main, processIo, type Io } from "./io";

export const FEEDBACK_FILE = "feedback.jsonl";

export function run(args: readonly string[], io: Io = processIo, clock: Clock = systemClock): number {
  const [dir, json] = args;
  if (!dir || !json) {
    io.stderr("usage: feedback <research/project-dir> '<event json without id/at>'");
    return EXIT.usage;
  }
  try {
    const ev = appendFeedback(join(dir, FEEDBACK_FILE), JSON.parse(json), clock);
    io.stdout(`recorded ${ev.id}`);
    return EXIT.ok;
  } catch (e) {
    io.stderr((e as Error).message);
    return EXIT.fail;
  }
}

main(import.meta, (a) => run(a));
