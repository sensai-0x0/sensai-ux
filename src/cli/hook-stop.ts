import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PROJECT_FILES, validateProject } from "../validate/project";
import { formatIssue } from "./format";
import { hooksDisabled, parseHookInput, readStdin, type Env } from "./hook-input";
import { EXIT, processIo, type Io } from "./io";

function researchProjects(root: string): string[] {
  const research = join(root, "research");
  if (!existsSync(research)) return [];
  return readdirSync(research, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(research, d.name))
    .filter((dir) => Object.values(PROJECT_FILES).some((f) => existsSync(join(dir, f))));
}

/**
 * Stop hook: full validation sweep of every research project, catching writes the PostToolUse
 * hook cannot see (e.g. via Bash). Exit 2 keeps Claude working; never loops (stop_hook_active).
 */
export function run(stdin: string, io: Io = processIo, env: Env = process.env): number {
  if (hooksDisabled(env) || parseHookInput(stdin)?.stop_hook_active === true) return EXIT.ok;
  const root = env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const failures = researchProjects(root).flatMap((dir) => {
    const errs = validateProject(dir).issues.filter((i) => i.severity === "error");
    return errs.length === 0 ? [] : [{ dir, errs }];
  });
  if (failures.length === 0) return EXIT.ok;
  failures.forEach(({ dir, errs }) => {
    io.stderr(`sensai-uiux: ${dir} fails validation:`);
    errs.slice(0, 20).forEach((e) => io.stderr(`  ${formatIssue(e)}`));
  });
  io.stderr("Fix these research artifacts, or report them as unresolved, before finishing.");
  return EXIT.block;
}

if (import.meta.main) process.exit(run(await readStdin()));
