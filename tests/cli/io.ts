import type { Io } from "../../src/cli/io";

export function captureIo(): Io & { out: () => string; err: () => string } {
  const o: string[] = [];
  const e: string[] = [];
  return { stdout: (s) => o.push(s), stderr: (s) => e.push(s), out: () => o.join("\n"), err: () => e.join("\n") };
}
