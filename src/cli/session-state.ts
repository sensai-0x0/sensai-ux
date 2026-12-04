import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Env } from "./hook-input";

/** Per-session list of research projects written in this session. Lives outside the repo. */
const stateDir = (env: Env) => env.SENSAI_UIUX_STATE_DIR ?? join(tmpdir(), "sensai-uiux");
const safeId = (id: string) => id.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 128);
const fileFor = (env: Env, sessionId: string) => join(stateDir(env), `${safeId(sessionId)}.touched`);

export function recordTouched(env: Env, sessionId: string | undefined, projectDir: string): void {
  if (!sessionId) return;
  mkdirSync(stateDir(env), { recursive: true });
  appendFileSync(fileFor(env, sessionId), `${projectDir}\n`, "utf8");
}

export function touchedProjects(env: Env, sessionId: string | undefined): string[] {
  if (!sessionId) return [];
  const file = fileFor(env, sessionId);
  if (!existsSync(file)) return [];
  return [...new Set(readFileSync(file, "utf8").split("\n").filter((l) => l.trim() !== ""))];
}
