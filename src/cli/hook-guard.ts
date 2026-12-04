import { EXIT, processIo, type Io } from "./io";
import { hooksDisabled, parseHookInput, readStdin, type Env } from "./hook-input";
import { isHistoryPath } from "./protected-paths";
import { shellWriteTargets } from "./shell-writes";

const EDIT_TOOLS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);

function violation(tool: string | undefined, file: unknown, command: unknown): string | undefined {
  if (tool && EDIT_TOOLS.has(tool) && typeof file === "string" && isHistoryPath(file)) return file;
  if (tool === "Bash" && typeof command === "string") return shellWriteTargets(command)[0];
  return undefined;
}

/** PreToolUse hook: denies direct edits to append-only research history (CA-04, CA-05). Exit 2 blocks. */
export function run(stdin: string, io: Io = processIo, env: Env = process.env): number {
  if (hooksDisabled(env)) return EXIT.ok;
  const input = parseHookInput(stdin);
  const hit = input && violation(input.tool_name, input.tool_input?.file_path, input.tool_input?.command);
  if (!hit) return EXIT.ok;
  io.stderr(`sensai-uiux: ${hit} is append-only research history. Use the CLIs instead:`);
  io.stderr("feedback.ts (fast-loop events), review.ts (reviews), checkpoint.ts (checkpoints).");
  return EXIT.block;
}

if (import.meta.main) process.exit(run(await readStdin()));
