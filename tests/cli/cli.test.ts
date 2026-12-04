import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureIo } from "./io";
import { run as validate } from "../../src/cli/validate";
import { run as intake } from "../../src/cli/intake";
import { run as review } from "../../src/cli/review";
import { run as feedback } from "../../src/cli/feedback";
import { run as checkpoint } from "../../src/cli/checkpoint";
import { run as hook } from "../../src/cli/hook-validate";
import { run as evalCli } from "../../src/cli/eval";
import { makeProject, fixedClock } from "../fixture-dir";
import { GOOD_BRIEF } from "../validate/helpers";

let dir = "";
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

describe("validate", () => {
  test("exit 0 for a valid project", () => {
    dir = makeProject();
    const io = captureIo();
    expect(validate([dir], io)).toBe(0);
    expect(io.out()).toContain("OK");
  });
  test("exit 1 with located errors for an invalid project", () => {
    dir = makeProject(GOOD_BRIEF.replace("[E2]", "[E9]"));
    const io = captureIo();
    expect(validate([dir], io)).toBe(1);
    expect(io.err()).toMatch(/brief\.md:\d+ CITATION_UNRESOLVED/);
  });
  test("exit 64 on missing argument", () => {
    expect(validate([], captureIo())).toBe(64);
  });
});

describe("intake", () => {
  test("prints the assessment as JSON; exit 3 while fields are missing", () => {
    dir = mkdtempSync(join(tmpdir(), "in-"));
    writeFileSync(join(dir, "c.json"), JSON.stringify({ project: "p", product: "usability of signup" }));
    const io = captureIo();
    expect(intake([join(dir, "c.json")], io)).toBe(3);
    const out = JSON.parse(io.out());
    expect(out.missing).toContain("decision");
    expect(out.suggested_research_type).toBe("usability");
  });
  test("exit 0 when complete", () => {
    dir = makeProject();
    expect(intake([join(dir, "context.json")], captureIo())).toBe(0);
  });
  test("exit 1 on unreadable input", () => {
    expect(intake(["/nonexistent/c.json"], captureIo())).toBe(1);
  });
});

describe("review", () => {
  const rec = (reviewer: string) => ({
    artifact: "brief.md", author: "research-author", reviewer, verdict: "approve", findings: [],
    reviewed_at: "2026-12-04T10:00:00.000Z",
  });
  test("records an independent review", () => {
    dir = makeProject();
    writeFileSync(join(dir, "r.json"), JSON.stringify(rec("independent-reviewer")));
    expect(review([dir, join(dir, "r.json")], captureIo())).toBe(0);
  });
  test("refuses self-review with exit 1", () => {
    dir = makeProject();
    writeFileSync(join(dir, "r.json"), JSON.stringify(rec("research-author")));
    const io = captureIo();
    expect(review([dir, join(dir, "r.json")], io)).toBe(1);
    expect(io.err()).toContain("SELF_REVIEW");
  });
});

describe("feedback", () => {
  test("appends an event from JSON args", () => {
    dir = makeProject();
    const ev = { loop: "fast", kind: "correction", scope: "project:demo", summary: "s",
      provenance: { actor: "human:user", evidence: ["human:answer"] } };
    const io = captureIo();
    expect(feedback([dir, JSON.stringify(ev)], io, fixedClock())).toBe(0);
    expect(io.out()).toContain("F1");
  });
  test("rejects invalid events with exit 1", () => {
    dir = makeProject();
    expect(feedback([dir, "{}"], captureIo(), fixedClock())).toBe(1);
  });
});

describe("checkpoint", () => {
  test("write then resume", () => {
    dir = makeProject();
    expect(checkpoint(["write", dir, "brief"], captureIo(), fixedClock())).toBe(0);
    const io = captureIo();
    expect(checkpoint(["resume", dir], io, fixedClock())).toBe(0);
    expect(JSON.parse(io.out()).status).toBe("ok");
  });
  test("resume refuses stale state with exit 1", () => {
    dir = makeProject();
    checkpoint(["write", dir, "brief"], captureIo(), fixedClock());
    writeFileSync(join(dir, "brief.md"), "x");
    expect(checkpoint(["resume", dir], captureIo(), fixedClock())).toBe(1);
  });
  test("rejects an unknown step", () => {
    dir = makeProject();
    expect(checkpoint(["write", dir, "bogus"], captureIo(), fixedClock())).toBe(64);
  });
});

describe("hook-validate", () => {
  const payload = (file: string) => JSON.stringify({ tool_input: { file_path: file } });
  const researchProject = (brief = GOOD_BRIEF) => {
    const root = mkdtempSync(join(tmpdir(), "hook-"));
    const src = makeProject(brief);
    const proj = join(root, "research", "demo");
    mkdirSync(proj, { recursive: true });
    readdirSync(src).forEach((f) => writeFileSync(join(proj, f), readFileSync(join(src, f))));
    rmSync(src, { recursive: true, force: true });
    return { root, proj };
  };
  test("ignores files outside research/", () => {
    expect(hook(payload("/tmp/x/src/a.ts"), captureIo(), {})).toBe(0);
  });
  test("passes a valid research project", () => {
    const { root, proj } = researchProject(); dir = root;
    expect(hook(payload(join(proj, "brief.md")), captureIo(), {})).toBe(0);
  });
  test("exit 2 with problems for an invalid research project", () => {
    const { root, proj } = researchProject(GOOD_BRIEF.replace("[E1].\n\n## Research", ".\n\n## Research")); dir = root;
    const io = captureIo();
    expect(hook(payload(join(proj, "brief.md")), io, {})).toBe(2);
    expect(io.err()).toContain("CLAIM_UNCITED");
  });
  test("validates only the draft context while the project is incomplete", () => {
    const root = mkdtempSync(join(tmpdir(), "hook-")); dir = root;
    const proj = join(root, "research", "demo");
    mkdirSync(proj, { recursive: true });
    writeFileSync(join(proj, "context.json"), JSON.stringify({ project: "demo" }));
    expect(hook(payload(join(proj, "context.json")), captureIo(), {})).toBe(0);
    writeFileSync(join(proj, "context.json"), JSON.stringify({ project: "../x" }));
    expect(hook(payload(join(proj, "context.json")), captureIo(), {})).toBe(2);
  });
  test("disabled by env", () => {
    expect(hook("not json", captureIo(), { SENSAI_UIUX_HOOKS_DISABLED: "1" })).toBe(0);
  });
  test("malformed payload fails open with exit 0", () => {
    expect(hook("not json", captureIo(), {})).toBe(0);
  });
});

describe("eval", () => {
  test("exit 0 and writes a card when gates pass", () => {
    dir = mkdtempSync(join(tmpdir(), "cards-"));
    const io = captureIo();
    expect(evalCli(["--fixtures", join(import.meta.dir, "../../fixtures"), "--cards", dir], io, fixedClock())).toBe(0);
    expect(readdirSync(dir)).toHaveLength(1);
    expect(io.out()).toContain("PASS");
  });
  test("exit 1 when no fixtures", () => {
    dir = mkdtempSync(join(tmpdir(), "cards-"));
    expect(evalCli(["--fixtures", dir, "--cards", dir], captureIo(), fixedClock())).toBe(1);
  });
});
