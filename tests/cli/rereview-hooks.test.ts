import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureIo } from "./io";
import { run as guard } from "../../src/cli/hook-guard";
import { run as stop } from "../../src/cli/hook-stop";
import { run as hook } from "../../src/cli/hook-validate";
import { CONTEXT } from "../fixture-dir";
import { GOOD_BRIEF, GOOD_EVIDENCE } from "../validate/helpers";

const write = (file: string) => JSON.stringify({ tool_name: "Write", tool_input: { file_path: file } });
const bash = (command: string) => JSON.stringify({ tool_name: "Bash", tool_input: { command } });

describe("N2: guard normalises edit-tool paths", () => {
  test.each([
    "/p/research/butler/./feedback.jsonl", "/p/research/butler//feedback.jsonl",
    "/p/Research/butler/feedback.jsonl", "/p/research/butler/feedback.JSONL",
  ])("%s is denied", (f) => expect(guard(write(f), captureIo(), {})).toBe(2));
});

describe("N2: guard flags shell writes to protected paths", () => {
  test.each([
    "echo x >> research/butler/feedback.jsonl",
    "echo x>research/butler/reviews.jsonl",
    "tee -a research/butler/feedback.jsonl < x",
    "sed -i '' 's/a/b/' research/butler/feedback.jsonl",
    "rm -rf research/butler/.checkpoints",
    "rm -rf research/butler",
    "mv /tmp/x research/butler/feedback.jsonl",
    "cp /tmp/x research/butler/.checkpoints/0001-brief.json",
    "truncate -s 0 research/butler/reviews.jsonl",
    "git checkout -- research/butler/feedback.jsonl",
  ])("%s", (cmd) => expect(guard(bash(cmd), captureIo(), {})).toBe(2));
});

describe("N2: guard allows reads", () => {
  test.each([
    "jq . research/butler/reviews.jsonl 2>/dev/null",
    "cat research/butler/feedback.jsonl > /tmp/copy.txt",
    "cp research/butler/feedback.jsonl backup/",
    "wc -l research/butler/feedback.jsonl && bun -e \"x=>x\"",
    "ls research/butler/.checkpoints/ | sort -r > /dev/null",
    `bun feedback.ts research/butler '{"summary":"a -> b","provenance":{"evidence":["file:research/butler/reviews.jsonl"]}}'`,
  ])("%s", (cmd) => expect(guard(bash(cmd), captureIo(), {})).toBe(0));
});

let root = "";
afterEach(() => root && rmSync(root, { recursive: true, force: true }));
function project(name: string, files: Record<string, string>) {
  const dir = join(root, "research", name);
  mkdirSync(dir, { recursive: true });
  Object.entries(files).forEach(([f, c]) => writeFileSync(join(dir, f), c));
  return dir;
}
const full = (brief = GOOD_BRIEF) => ({
  "context.json": JSON.stringify(CONTEXT), "evidence.json": JSON.stringify(GOOD_EVIDENCE), "brief.md": brief,
});

describe("N1: Stop hook only sweeps complete projects touched this session", () => {
  test("an intake-in-progress project does not block stopping", () => {
    root = mkdtempSync(join(tmpdir(), "st-"));
    const dir = project("demo", { "context.json": JSON.stringify({ project: "demo", product: "x" }) });
    const env = { CLAUDE_PROJECT_DIR: root, SENSAI_UIUX_STATE_DIR: join(root, ".state") };
    hook(JSON.stringify({ session_id: "s1", tool_input: { file_path: join(dir, "context.json") } }), captureIo(), env);
    expect(stop(JSON.stringify({ session_id: "s1" }), captureIo(), env)).toBe(0);
  });
  test("an invalid project not touched this session does not block", () => {
    root = mkdtempSync(join(tmpdir(), "st-"));
    project("old", full(GOOD_BRIEF.replace("[E2]", "[E9]")));
    const env = { CLAUDE_PROJECT_DIR: root, SENSAI_UIUX_STATE_DIR: join(root, ".state") };
    expect(stop(JSON.stringify({ session_id: "s2" }), captureIo(), env)).toBe(0);
  });
  test("a touched complete project that is invalid blocks", () => {
    root = mkdtempSync(join(tmpdir(), "st-"));
    const dir = project("demo", full());
    const env = { CLAUDE_PROJECT_DIR: root, SENSAI_UIUX_STATE_DIR: join(root, ".state") };
    hook(JSON.stringify({ session_id: "s3", tool_input: { file_path: join(dir, "brief.md") } }), captureIo(), env);
    writeFileSync(join(dir, "brief.md"), GOOD_BRIEF.replace("[E2]", "[E9]"));
    const io = captureIo();
    expect(stop(JSON.stringify({ session_id: "s3" }), io, env)).toBe(2);
    expect(io.err()).toContain("CITATION_UNRESOLVED");
  });
  test("a crash while sweeping blocks with a message instead of failing open", () => {
    root = mkdtempSync(join(tmpdir(), "st-"));
    const dir = project("demo", full());
    const env = { CLAUDE_PROJECT_DIR: root, SENSAI_UIUX_STATE_DIR: join(root, ".state") };
    hook(JSON.stringify({ session_id: "s4", tool_input: { file_path: join(dir, "brief.md") } }), captureIo(), env);
    rmSync(join(dir, "brief.md"));
    mkdirSync(join(dir, "brief.md"));
    const io = captureIo();
    expect(stop(JSON.stringify({ session_id: "s4" }), io, env)).toBe(2);
    expect(io.err()).toContain("crashed");
  });
});

describe("N4: relative research paths are validated", () => {
  test("research/<p>/brief.md relative to cwd", () => {
    root = mkdtempSync(join(tmpdir(), "rel-"));
    project("demo", { "brief.md": "no front matter" });
    const prev = process.cwd();
    process.chdir(root);
    try {
      expect(hook(write("research/demo/brief.md"), captureIo(), {})).toBe(2);
    } finally {
      process.chdir(prev);
    }
  });
});

describe("T4: session-state failure never blocks a valid write", () => {
  test("unwritable state dir", () => {
    root = mkdtempSync(join(tmpdir(), "t4-"));
    const dir = project("demo", full());
    writeFileSync(join(root, "state-is-a-file"), "x");
    const env = { SENSAI_UIUX_STATE_DIR: join(root, "state-is-a-file", "sub") };
    expect(hook(JSON.stringify({ session_id: "s", tool_input: { file_path: join(dir, "brief.md") } }), captureIo(), env)).toBe(0);
  });
});
