import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureIo } from "./io";
import { run as hook } from "../../src/cli/hook-validate";
import { run as guard } from "../../src/cli/hook-guard";
import { run as stop } from "../../src/cli/hook-stop";
import { run as review } from "../../src/cli/review";
import { CONTEXT, makeProject } from "../fixture-dir";
import { GOOD_BRIEF, GOOD_EVIDENCE } from "../validate/helpers";

let root = "";
afterEach(() => root && rmSync(root, { recursive: true, force: true }));
const payload = (tool: string, file: string) => JSON.stringify({ tool_name: tool, tool_input: { file_path: file } });

function research(files: Record<string, string>) {
  root = mkdtempSync(join(tmpdir(), "hh-"));
  const proj = join(root, "research", "demo");
  mkdirSync(proj, { recursive: true });
  Object.entries(files).forEach(([f, c]) => writeFileSync(join(proj, f), c));
  return proj;
}

describe("PreToolUse guard (review M3)", () => {
  test.each(["Write", "Edit", "MultiEdit"])("%s on research/**/*.jsonl is denied with exit 2", (tool) => {
    const io = captureIo();
    expect(guard(payload(tool, "/x/research/demo/feedback.jsonl"), io, {})).toBe(2);
    expect(io.err()).toContain("append-only");
  });
  test("checkpoint files are protected too", () => {
    expect(guard(payload("Write", "/x/research/demo/.checkpoints/0001-brief.json"), captureIo(), {})).toBe(2);
  });
  test("other research files are allowed", () => {
    expect(guard(payload("Write", "/x/research/demo/brief.md"), captureIo(), {})).toBe(0);
  });
  test("files outside research/ are allowed", () => {
    expect(guard(payload("Write", "/x/src/feedback.jsonl"), captureIo(), {})).toBe(0);
  });
  test("Bash redirection into a protected log is denied", () => {
    const p = JSON.stringify({ tool_name: "Bash", tool_input: { command: "echo x >> research/demo/reviews.jsonl" } });
    expect(guard(p, captureIo(), {})).toBe(2);
  });
  test("disabled by env and fail-open on bad payload", () => {
    expect(guard(payload("Write", "/x/research/d/f.jsonl"), captureIo(), { SENSAI_UIUX_HOOKS_DISABLED: "1" })).toBe(0);
    expect(guard("nope", captureIo(), {})).toBe(0);
  });
});

describe("PostToolUse hook (review M4)", () => {
  test("a lone brief is validated structurally", () => {
    const proj = research({ "brief.md": "# no front matter\n\nUsers hate it.\n" });
    const io = captureIo();
    expect(hook(payload("Write", join(proj, "brief.md")), io, {})).toBe(2);
    expect(io.err()).toContain("FRONTMATTER_MISSING");
  });
  test("a crash on a research path blocks instead of failing open", () => {
    const proj = research({ "context.json": JSON.stringify(CONTEXT), "evidence.json": JSON.stringify(GOOD_EVIDENCE) });
    mkdirSync(join(proj, "brief.md"));
    const io = captureIo();
    expect(hook(payload("Write", join(proj, "brief.md")), io, {})).toBe(2);
    expect(io.err()).toContain("validator crashed");
  });
});

describe("Stop hook sweep (review M4)", () => {
  test("blocks stop when a research project written this session is invalid", () => {
    const proj = research({ "context.json": JSON.stringify(CONTEXT), "evidence.json": JSON.stringify(GOOD_EVIDENCE),
      "brief.md": GOOD_BRIEF.replace("[E2]", "[E9]") });
    const env = { CLAUDE_PROJECT_DIR: root, SENSAI_UIUX_STATE_DIR: join(root, ".state") };
    hook(JSON.stringify({ session_id: "s", tool_input: { file_path: join(proj, "brief.md") } }), captureIo(), env);
    const io = captureIo();
    expect(stop(JSON.stringify({ session_id: "s", stop_hook_active: false }), io, env)).toBe(2);
    expect(io.err()).toContain(join("research", "demo"));
  });
  test("passes when all projects are valid", () => {
    research({ "context.json": JSON.stringify(CONTEXT), "evidence.json": JSON.stringify(GOOD_EVIDENCE), "brief.md": GOOD_BRIEF });
    expect(stop("{}", captureIo(), { CLAUDE_PROJECT_DIR: root })).toBe(0);
  });
  test("does not loop: passes when stop_hook_active", () => {
    research({ "brief.md": "bad" });
    expect(stop(JSON.stringify({ stop_hook_active: true }), captureIo(), { CLAUDE_PROJECT_DIR: root })).toBe(0);
  });
  test("no research folder is fine", () => {
    root = mkdtempSync(join(tmpdir(), "hh-"));
    expect(stop("{}", captureIo(), { CLAUDE_PROJECT_DIR: root })).toBe(0);
  });
});

describe("review CLI reads JSON from stdin with '-' (review L4)", () => {
  test("records a review piped on stdin", () => {
    const dir = makeProject();
    const rec = { artifact: "brief.md", author: "research-author", reviewer: "independent-reviewer",
      verdict: "approve", findings: [], reviewed_at: "2026-12-04T10:00:00.000Z" };
    expect(review([dir, "-"], captureIo(), () => JSON.stringify(rec))).toBe(0);
    rmSync(dir, { recursive: true, force: true });
  });
});
