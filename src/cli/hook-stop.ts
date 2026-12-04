import { validateProject } from "../validate/project";
import { formatIssue } from "./format";
import { hooksDisabled, parseHookInput, readStdin, type Env } from "./hook-input";
import { isCompleteProject } from "./hook-validate";
import { EXIT, processIo, type Io } from "./io";
import { touchedProjects } from "./session-state";

function projectErrors(dir: string): string[] {
  try {
    return validateProject(dir).issues.filter((i) => i.severity === "error").map(formatIssue);
  } catch (e) {
    return [`validator crashed: ${(e as Error).message}`];
  }
}

/**
 * Stop hook: re-validates the complete research projects written in this session, catching later
 * edits the per-write hook did not see. Projects mid-intake (incomplete) and projects untouched this
 * session are skipped, so Claude can stop to ask the user. Never loops (stop_hook_active).
 */
export function run(stdin: string, io: Io = processIo, env: Env = process.env): number {
  const input = parseHookInput(stdin);
  if (hooksDisabled(env) || input?.stop_hook_active === true) return EXIT.ok;
  const failures = touchedProjects(env, input?.session_id)
    .filter(isCompleteProject)
    .map((dir) => ({ dir, errs: projectErrors(dir) }))
    .filter((f) => f.errs.length > 0);
  if (failures.length === 0) return EXIT.ok;
  failures.forEach(({ dir, errs }) => {
    io.stderr(`sensai-uiux: ${dir} fails validation:`);
    errs.slice(0, 20).forEach((e) => io.stderr(`  ${e}`));
  });
  io.stderr("Fix these research artifacts, or report them as unresolved, before finishing.");
  return EXIT.block;
}

if (import.meta.main) process.exit(run(await readStdin()));
