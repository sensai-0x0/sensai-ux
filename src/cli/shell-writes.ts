import { isHistoryOrProject, isHistoryPath } from "./protected-paths";

/**
 * Best-effort detection of shell commands that write to research history. It looks only at write
 * targets (redirects, tee, sed -i, truncate, rm, mv/cp destinations, git checkout), so reads pass.
 * Interpreter one-liners and `cd` + relative paths are not detected: the M4 hash chain is the real control.
 */
const SEGMENT_SPLIT = /&&|\|\||;|\|/;
const REDIRECT = /(?:^|[^0-9&<>=-])>{1,2}\s*([^\s;&|]+)/g;

const tokens = (segment: string): string[] =>
  segment.trim().split(/\s+/).filter((t) => t !== "").map((t) => t.replace(/^['"]|['"]$/g, ""));

const args = (ts: readonly string[]) => ts.slice(1).filter((t) => !t.startsWith("-"));

function segmentTargets(segment: string): string[] {
  const ts = tokens(segment);
  const [cmd, sub] = ts;
  switch (cmd) {
    case "tee": case "truncate": return args(ts).filter(isHistoryPath);
    case "sed": return ts.some((t) => t.startsWith("-i")) ? args(ts).filter(isHistoryPath) : [];
    case "rm": case "rmdir": return args(ts).filter(isHistoryOrProject);
    case "mv": case "cp": case "install": {
      const dest = args(ts).at(-1);
      return dest && isHistoryPath(dest) ? [dest] : [];
    }
    case "git": return sub === "checkout" || sub === "restore" ? args(ts.slice(1)).filter(isHistoryOrProject) : [];
    default: return [];
  }
}

export function shellWriteTargets(command: string): string[] {
  const redirects = [...command.matchAll(REDIRECT)].map((m) => m[1] ?? "").filter(isHistoryPath);
  return [...redirects, ...command.split(SEGMENT_SPLIT).flatMap(segmentTargets)];
}
