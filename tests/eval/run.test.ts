import { afterEach, describe, expect, test } from "bun:test";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runFixture, runAll, gatesPass } from "../../src/eval/run";
import { fixedClock } from "../fixture-dir";

const ROOT = join(import.meta.dir, "../../fixtures");
let tmp = "";
afterEach(() => tmp && rmSync(tmp, { recursive: true, force: true }));

describe("runFixture on golden fixtures", () => {
  test.each(["sentinel-cyber", "butler"])("%s passes end to end and rejects its bad case", (name) => {
    const r = runFixture(join(ROOT, name), fixedClock());
    expect(r.golden.steps.every((s) => s.ok)).toBe(true);
    expect(r.golden.ok).toBe(true);
    expect(r.bad.rejected).toBe(true);
    expect(r.bad.missing_codes).toEqual([]);
  });
  test("does not modify the fixture directory", () => {
    tmp = mkdtempSync(join(tmpdir(), "fx-"));
    cpSync(join(ROOT, "butler"), join(tmp, "butler"), { recursive: true });
    runFixture(join(tmp, "butler"), fixedClock());
    expect(Bun.file(join(tmp, "butler", "feedback.jsonl")).size).toBe(0);
  });
});

describe("gate failures are reported, not hidden", () => {
  test("a bad case missing an expected code is not counted as rejected", () => {
    tmp = mkdtempSync(join(tmpdir(), "fx-"));
    cpSync(join(ROOT, "butler"), join(tmp, "butler"), { recursive: true });
    writeFileSync(join(tmp, "butler", "bad", "expected.json"),
      JSON.stringify({ validation_codes: ["QUOTE_UNCITED_NEVER"], review_codes: ["SELF_REVIEW"] }));
    const r = runFixture(join(tmp, "butler"), fixedClock());
    expect(r.bad.rejected).toBe(false);
    expect(r.bad.missing_codes).toEqual(["QUOTE_UNCITED_NEVER"]);
  });
  test("a broken golden brief fails the golden run", () => {
    tmp = mkdtempSync(join(tmpdir(), "fx-"));
    cpSync(join(ROOT, "butler"), join(tmp, "butler"), { recursive: true });
    writeFileSync(join(tmp, "butler", "brief.md"), "# broken");
    expect(runFixture(join(tmp, "butler"), fixedClock()).golden.ok).toBe(false);
  });
});

describe("runAll", () => {
  test("produces a card whose gates pass for the committed fixtures", () => {
    const card = runAll(ROOT, fixedClock());
    expect(card.fixtures.map((f) => f.name).sort()).toEqual(["butler", "sentinel-cyber"]);
    expect(card.metrics.citation_validity).toBe(1);
    expect(gatesPass(card)).toBe(true);
  });
  test("an empty fixtures root fails the gate", () => {
    tmp = mkdtempSync(join(tmpdir(), "fx-"));
    expect(gatesPass(runAll(tmp, fixedClock()))).toBe(false);
  });
});
