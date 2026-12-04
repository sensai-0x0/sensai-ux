import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, sep } from "node:path";
import { ResearchContextDraft } from "../schemas/context";
import { EvidenceRegister } from "../schemas/evidence";
import { PROJECT_FILES, validateProject } from "../validate/project";
import { formatIssue } from "./format";
import { EXIT, main, processIo, type Io } from "./io";

const RESEARCH_SEGMENT = `${sep}research${sep}`;

function filePathFrom(stdin: string): string | undefined {
  try {
    const p = (JSON.parse(stdin) as { tool_input?: { file_path?: unknown } }).tool_input?.file_path;
    return typeof p === "string" ? p : undefined;
  } catch {
    return undefined;
  }
}

/** Errors for a single file while the project is still incomplete. */
function partialErrors(file: string): string[] {
  const schema = basename(file) === PROJECT_FILES.context ? ResearchContextDraft
    : basename(file) === PROJECT_FILES.evidence ? EvidenceRegister : undefined;
  if (!schema) return [];
  try {
    const r = schema.safeParse(JSON.parse(readFileSync(file, "utf8")));
    return r.success ? [] : r.error.issues.map((i) => `${basename(file)} ${i.path.join(".")}: ${i.message}`);
  } catch (e) {
    return [`${basename(file)}: ${(e as Error).message}`];
  }
}

/**
 * PostToolUse hook: validates research artifacts on write. Exit 2 feeds problems back to Claude.
 * Fails open (exit 0) on anything that is not a research artifact or a malformed payload.
 */
export function run(stdin: string, io: Io = processIo, env: Record<string, string | undefined> = process.env): number {
  if (env.SENSAI_UIUX_HOOKS_DISABLED === "1") return EXIT.ok;
  const file = filePathFrom(stdin);
  if (!file || !file.includes(RESEARCH_SEGMENT) || !existsSync(file)) return EXIT.ok;
  const dir = dirname(file);
  const complete = Object.values(PROJECT_FILES).every((f) => existsSync(`${dir}${sep}${f}`));
  const errors = complete
    ? validateProject(dir).issues.filter((i) => i.severity === "error").map(formatIssue)
    : partialErrors(file);
  if (errors.length === 0) return EXIT.ok;
  io.stderr(`sensai-uiux validation failed for ${dir}:`);
  errors.slice(0, 40).forEach((e) => io.stderr(e));
  io.stderr("Fix the artifact (see rules/evidence.md) before moving on.");
  return EXIT.block;
}

if (import.meta.main) {
  const stdin = await Bun.stdin.text();
  process.exit(run(stdin));
}
