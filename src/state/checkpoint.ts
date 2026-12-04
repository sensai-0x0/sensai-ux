import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { Checkpoint } from "../schemas/checkpoint";
import { systemClock, type Clock } from "../util/clock";

export const CHECKPOINT_DIR = ".checkpoints";
type Step = Checkpoint["step"];

export type ResumeResult =
  | { status: "empty" }
  | { status: "ok"; checkpoint: Checkpoint }
  | { status: "tampered"; file: string }
  | { status: "stale"; checkpoint: Checkpoint; changed: string[] };

const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");

function safePath(dir: string, rel: string): string {
  const abs = resolve(dir, rel);
  if (relative(resolve(dir), abs).startsWith("..")) throw new Error(`artifact "${rel}" is outside the project`);
  if (!existsSync(abs)) throw new Error(`artifact "${rel}" does not exist`);
  return abs;
}

const contentHash = (cp: Omit<Checkpoint, "hash">) =>
  sha256(JSON.stringify({ project: cp.project, step: cp.step, created_at: cp.created_at, artifacts: cp.artifacts }));

function projectSlug(dir: string): string {
  const ctx = JSON.parse(readFileSync(join(dir, "context.json"), "utf8")) as { project?: unknown };
  if (typeof ctx.project !== "string") throw new Error("context.json has no project");
  return ctx.project;
}

function listCheckpoints(dir: string): string[] {
  const cpDir = join(dir, CHECKPOINT_DIR);
  if (!existsSync(cpDir)) return [];
  return readdirSync(cpDir).filter((f) => /^\d{4}-[a-z]+\.json$/.test(f)).sort();
}

/** Hashes the named artifacts and writes the next numbered checkpoint (CA-05). */
export function writeCheckpoint(dir: string, step: Step, artifacts: readonly string[], clock: Clock = systemClock): Checkpoint {
  const entries = artifacts.map((p) => ({ path: p, sha256: sha256(readFileSync(safePath(dir, p))) }));
  const body = { project: projectSlug(dir), step, created_at: clock().toISOString(), artifacts: entries };
  const cp = Checkpoint.parse({ ...body, hash: contentHash(body) });
  const seq = String(listCheckpoints(dir).length + 1).padStart(4, "0");
  mkdirSync(join(dir, CHECKPOINT_DIR), { recursive: true });
  writeFileSync(join(dir, CHECKPOINT_DIR, `${seq}-${step}.json`), `${JSON.stringify(cp, null, 2)}\n`, { flag: "wx" });
  return cp;
}

function loadIntact(path: string): Checkpoint | undefined {
  try {
    const r = Checkpoint.safeParse(JSON.parse(readFileSync(path, "utf8")));
    return r.success && contentHash(r.data) === r.data.hash ? r.data : undefined;
  } catch {
    return undefined;
  }
}

/** Resumes from the latest checkpoint; refuses tampered or stale state rather than guessing. */
export function resume(dir: string): ResumeResult {
  const latest = listCheckpoints(dir).at(-1);
  if (!latest) return { status: "empty" };
  const cp = loadIntact(join(dir, CHECKPOINT_DIR, latest));
  if (!cp) return { status: "tampered", file: latest };
  const changed = cp.artifacts
    .filter((a) => !existsSync(join(dir, a.path)) || sha256(readFileSync(join(dir, a.path))) !== a.sha256)
    .map((a) => a.path);
  return changed.length > 0 ? { status: "stale", checkpoint: cp, changed } : { status: "ok", checkpoint: cp };
}
