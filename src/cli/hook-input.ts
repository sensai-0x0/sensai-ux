export type Env = Record<string, string | undefined>;

export interface HookInput {
  readonly tool_name?: string;
  readonly tool_input?: { readonly file_path?: unknown; readonly command?: unknown };
  readonly stop_hook_active?: boolean;
  readonly session_id?: string;
}

/** Parses a hook payload; undefined on malformed input (callers fail open). */
export function parseHookInput(stdin: string): HookInput | undefined {
  try {
    const v = JSON.parse(stdin) as unknown;
    return v !== null && typeof v === "object" ? (v as HookInput) : undefined;
  } catch {
    return undefined;
  }
}

export const hooksDisabled = (env: Env): boolean => env.SENSAI_UIUX_HOOKS_DISABLED === "1";

export async function readStdin(): Promise<string> {
  return Bun.stdin.text();
}
