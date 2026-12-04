import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureIo } from "./io";
import { run } from "../../src/cli/methods";
import { CONTEXT } from "../fixture-dir";

let dir = "";
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

describe("methods CLI", () => {
  test("prints the plan for a complete context", () => {
    dir = mkdtempSync(join(tmpdir(), "m-"));
    writeFileSync(join(dir, "context.json"), JSON.stringify(CONTEXT));
    const io = captureIo();
    expect(run([join(dir, "context.json")], io)).toBe(0);
    expect(JSON.parse(io.out()).methods.length).toBeGreaterThan(0);
  });
  test("exit 3 with a question when mixed-methods is unclassifiable", () => {
    dir = mkdtempSync(join(tmpdir(), "m-"));
    writeFileSync(join(dir, "context.json"), JSON.stringify({ ...CONTEXT, research_type: "mixed-methods" }));
    const io = captureIo();
    expect(run([join(dir, "context.json")], io)).toBe(3);
    expect(JSON.parse(io.out()).ask).toBeDefined();
  });
  test("exit 1 for an incomplete context", () => {
    dir = mkdtempSync(join(tmpdir(), "m-"));
    writeFileSync(join(dir, "context.json"), JSON.stringify({ project: "p" }));
    expect(run([join(dir, "context.json")], captureIo())).toBe(1);
  });
  test("exit 64 without arguments", () => {
    expect(run([], captureIo())).toBe(64);
  });
});
