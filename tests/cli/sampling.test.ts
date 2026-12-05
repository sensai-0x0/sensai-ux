import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureIo } from "./io";
import { run } from "../../src/cli/sampling";
import { CONTEXT } from "../fixture-dir";

let dir = "";
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));
const ctxFile = (ctx: unknown) => {
  dir = mkdtempSync(join(tmpdir(), "s-"));
  writeFileSync(join(dir, "context.json"), JSON.stringify(ctx));
  return join(dir, "context.json");
};

describe("sampling CLI", () => {
  test("exit 3 when the plan has questions for the user", () => {
    const io = captureIo();
    expect(run([ctxFile(CONTEXT)], io)).toBe(3);
    expect(JSON.parse(io.out()).asks.length).toBeGreaterThan(0);
  });
  test("exit 0 when every size is ruled or supplied", () => {
    expect(run([ctxFile({ ...CONTEXT, sample_sizes: { "unmoderated-usability-test": 8 } })], captureIo())).toBe(0);
  });
  test("exit 1 for an invalid context, 64 without arguments", () => {
    expect(run([ctxFile({ project: "p" })], captureIo())).toBe(1);
    expect(run([], captureIo())).toBe(64);
  });
  test("exit 1 when sample_sizes overrides a rule or does not apply", () => {
    const io = captureIo();
    expect(run([ctxFile({ ...CONTEXT, sample_sizes: { "moderated-usability-test": 1 } })], io)).toBe(1);
    expect(io.err()).toContain("approved rule");
    expect(run([ctxFile({ ...CONTEXT, sample_sizes: { "heuristic-review": 2 } })], captureIo())).toBe(1);
    expect(run([ctxFile({ ...CONTEXT, survey_parameters: {
      population: 100, confidence: 0.95, margin: 0.05,
      sampling_frame: "Customer list", non_response_risks: ["Low response"],
    } })], captureIo())).toBe(1);
  });
});
