import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { GOOD_BRIEF, GOOD_EVIDENCE } from "../validate/helpers";
import { CONTEXT } from "../fixture-dir";

const HOOK = resolve(import.meta.dir, "../../src/cli/hook-validate.ts");
let root = "";
afterEach(() => root && rmSync(root, { recursive: true, force: true }));

function runHook(file: string) {
  const p = Bun.spawnSync(["bun", HOOK], {
    stdin: new TextEncoder().encode(JSON.stringify({ tool_name: "Write", tool_input: { file_path: file } })),
    env: { ...process.env, SENSAI_UIUX_HOOKS_DISABLED: "" },
  });
  return { code: p.exitCode, stderr: p.stderr.toString() };
}

describe("PostToolUse hook as a real process", () => {
  test("blocks an uncited claim with exit 2, then passes once fixed", () => {
    root = mkdtempSync(join(tmpdir(), "e2e-"));
    const proj = join(root, "research", "demo");
    mkdirSync(proj, { recursive: true });
    writeFileSync(join(proj, "context.json"), JSON.stringify(CONTEXT));
    writeFileSync(join(proj, "evidence.json"), JSON.stringify(GOOD_EVIDENCE));
    writeFileSync(join(proj, "brief.md"), GOOD_BRIEF.replace("Docs describe a 5-step flow [E2].", "Docs describe a 5-step flow."));
    const bad = runHook(join(proj, "brief.md"));
    expect(bad.code).toBe(2);
    expect(bad.stderr).toContain("CLAIM_UNCITED");
    writeFileSync(join(proj, "brief.md"), GOOD_BRIEF);
    expect(runHook(join(proj, "brief.md")).code).toBe(0);
  });
});
