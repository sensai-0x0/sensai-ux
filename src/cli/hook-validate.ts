import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";
import { ResearchContextDraft } from "../schemas/context";
import { EvidenceRegister } from "../schemas/evidence";
import { validateBrief } from "../validate/brief";
import { PROJECT_FILES, validateProject } from "../validate/project";
import { formatIssue } from "./format";
import { hooksDisabled, parseHookInput, readStdin, type Env } from "./hook-input";
import { EXIT, processIo, type Io } from "./io";
import { recordTouched } from "./session-state";

/** True when the parent of the file's directory is a `research` folder: research/<project>/<file>. */
function isResearchFile(abs: string): boolean {
  const parts = abs.split(sep);
  return parts.length >= 3 && parts[parts.length - 3]?.toLowerCase() === "research";
}

function jsonErrors(file: string, schema: typeof ResearchContextDraft | typeof EvidenceRegister): string[] {
  try {
    const r = schema.safeParse(JSON.parse(readFileSync(file, "utf8")));
    return r.success ? [] : r.error.issues.map((i) => `${basename(file)} ${i.path.join(".")}: ${i.message}`);
  } catch (e) {
    return [`${basename(file)}: ${(e as Error).message}`];
  }
}

/** Errors for a single file while the project is still incomplete. */
function partialErrors(file: string): string[] {
  switch (basename(file)) {
    case PROJECT_FILES.context: return jsonErrors(file, ResearchContextDraft);
    case PROJECT_FILES.evidence: return jsonErrors(file, EvidenceRegister);
    case PROJECT_FILES.brief:
      return validateBrief(readFileSync(file, "utf8")).filter((i) => i.severity === "error").map(formatIssue);
    default: return [];
  }
}

export const isCompleteProject = (dir: string): boolean =>
  Object.values(PROJECT_FILES).every((f) => existsSync(join(dir, f)));

function errorsFor(file: string): string[] {
  const dir = dirname(file);
  return isCompleteProject(dir)
    ? validateProject(dir).issues.filter((i) => i.severity === "error").map(formatIssue)
    : partialErrors(file);
}

/**
 * PostToolUse hook: validates research artifacts on write and records the project as touched in
 * this session (for the Stop sweep). Exit 2 feeds problems back to Claude. Non-research paths and
 * malformed payloads pass; a crash on a research path blocks.
 */
export function run(stdin: string, io: Io = processIo, env: Env = process.env): number {
  if (hooksDisabled(env)) return EXIT.ok;
  const input = parseHookInput(stdin);
  const raw = input?.tool_input?.file_path;
  if (typeof raw !== "string") return EXIT.ok;
  const file = resolve(raw);
  if (!isResearchFile(file) || !existsSync(file)) return EXIT.ok;
  try {
    recordTouched(env, input?.session_id, dirname(file));
  } catch (e) {
    io.stderr(`sensai-uiux: could not record session state (${(e as Error).message}); Stop sweep will skip this project`);
  }
  let errors: string[];
  try {
    errors = errorsFor(file);
  } catch (e) {
    errors = [`validator crashed: ${(e as Error).message}`];
  }
  if (errors.length === 0) return EXIT.ok;
  io.stderr(`sensai-uiux validation failed for ${dirname(file)}:`);
  errors.slice(0, 40).forEach((e) => io.stderr(e));
  io.stderr("Fix the artifact (see rules/evidence.md) before moving on.");
  return EXIT.block;
}

if (import.meta.main) process.exit(run(await readStdin()));
