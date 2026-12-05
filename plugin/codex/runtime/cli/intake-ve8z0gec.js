// @bun
import {
  systemClock
} from "./intake-jzxzydys.js";
import {
  IsoDate,
  NonBlank,
  Sha256,
  Slug,
  exports_external
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/schemas/checkpoint.ts
var CheckpointArtifact = exports_external.strictObject({
  path: NonBlank,
  sha256: Sha256,
  bytes: exports_external.number().int().nonnegative().optional()
});
var Checkpoint = exports_external.strictObject({
  project: Slug,
  step: exports_external.enum(["intake", "brief", "validated", "reviewed", "feedback"]),
  created_at: IsoDate,
  artifacts: exports_external.array(CheckpointArtifact),
  hash: Sha256
});

// plugin/sensai-ux/src/state/checkpoint.ts
import { createHash } from "crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { isAbsolute, join, relative, resolve } from "path";
var CHECKPOINT_DIR = ".checkpoints";
var sha256 = (data) => createHash("sha256").update(data).digest("hex");
var CHECKPOINT_FILE = /^(\d{4})-[a-z]+\.json$/;
function insideProject(dir, rel) {
  const abs = resolve(dir, rel);
  const r = relative(resolve(dir), abs);
  return r === "" || r.startsWith("..") || isAbsolute(r) ? undefined : abs;
}
function safePath(dir, rel) {
  const abs = insideProject(dir, rel);
  if (!abs)
    throw new Error(`artifact "${rel}" is outside the project`);
  if (!existsSync(abs))
    throw new Error(`artifact "${rel}" does not exist`);
  return abs;
}
function fingerprint(abs, rel) {
  const data = readFileSync(abs);
  return rel.endsWith(".jsonl") ? { path: rel, sha256: sha256(data), bytes: data.length } : { path: rel, sha256: sha256(data) };
}
var contentHash = (cp) => sha256(JSON.stringify({ project: cp.project, step: cp.step, created_at: cp.created_at, artifacts: cp.artifacts }));
function projectSlug(dir) {
  const ctx = JSON.parse(readFileSync(join(dir, "context.json"), "utf8"));
  if (typeof ctx.project !== "string")
    throw new Error("context.json has no project");
  return ctx.project;
}
function listCheckpoints(dir) {
  const cpDir = join(dir, CHECKPOINT_DIR);
  if (!existsSync(cpDir))
    return [];
  return readdirSync(cpDir).filter((f) => CHECKPOINT_FILE.test(f)).sort();
}
var nextSeq = (files) => String(files.reduce((max, f) => Math.max(max, Number(CHECKPOINT_FILE.exec(f)?.[1] ?? 0)), 0) + 1).padStart(4, "0");
function writeCheckpoint(dir, step, artifacts, clock = systemClock) {
  const entries = artifacts.map((p) => fingerprint(safePath(dir, p), p));
  const body = { project: projectSlug(dir), step, created_at: clock().toISOString(), artifacts: entries };
  const cp = Checkpoint.parse({ ...body, hash: contentHash(body) });
  mkdirSync(join(dir, CHECKPOINT_DIR), { recursive: true });
  const file = `${nextSeq(listCheckpoints(dir))}-${step}.json`;
  writeFileSync(join(dir, CHECKPOINT_DIR, file), `${JSON.stringify(cp, null, 2)}
`, { flag: "wx" });
  return cp;
}
function loadIntact(path) {
  try {
    const r = Checkpoint.safeParse(JSON.parse(readFileSync(path, "utf8")));
    return r.success && contentHash(r.data) === r.data.hash ? r.data : undefined;
  } catch {
    return;
  }
}
function artifactUnchanged(dir, a) {
  const abs = insideProject(dir, a.path);
  if (!abs || !existsSync(abs))
    return false;
  const data = readFileSync(abs);
  const slice = a.bytes === undefined ? data : data.subarray(0, a.bytes);
  return (a.bytes === undefined || data.length >= a.bytes) && sha256(slice) === a.sha256;
}
function currentProject(dir) {
  try {
    return projectSlug(dir);
  } catch {
    return;
  }
}
function resume(dir) {
  const latest = listCheckpoints(dir).at(-1);
  if (!latest)
    return { status: "empty" };
  const cp = loadIntact(join(dir, CHECKPOINT_DIR, latest));
  if (!cp)
    return { status: "tampered", file: latest, reason: "hash or schema mismatch" };
  if (cp.artifacts.some((a) => !insideProject(dir, a.path))) {
    return { status: "tampered", file: latest, reason: "artifact path outside the project" };
  }
  if (cp.project !== currentProject(dir)) {
    return { status: "tampered", file: latest, reason: "checkpoint belongs to a different project" };
  }
  const changed = cp.artifacts.filter((a) => !artifactUnchanged(dir, a)).map((a) => a.path);
  return changed.length > 0 ? { status: "stale", checkpoint: cp, changed } : { status: "ok", checkpoint: cp };
}

export { Checkpoint, writeCheckpoint, resume };
