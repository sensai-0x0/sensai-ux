import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { planSampling, surveySampleSize, SAMPLING_RULES } from "../../src/sampling/plan";
import { ResearchContext, type ResearchContext as Ctx } from "../../src/schemas/context";

const base: Ctx = {
  project: "p", product: "A checkout flow", decision: "d", research_questions: ["Where do users stall?"],
  audience: ["New shoppers", "Returning shoppers"], research_type: "usability", constraints: ["c"],
  privacy_posture: "No recordings without consent",
};

describe("rules are cited", () => {
  test("every rule has a statement and a source", () => {
    Object.values(SAMPLING_RULES).forEach((r) => {
      expect(r.statement.length).toBeGreaterThan(0);
      expect(r.source.length).toBeGreaterThan(0);
    });
  });
});

describe("planSampling", () => {
  test("segments come from audience lines, traced", () => {
    const p = planSampling(base);
    expect(p.ok && p.segments.map((s) => s.from)).toEqual(["audience[0]", "audience[1]"]);
  });
  test("moderated usability: 5 per segment, with the rule cited", () => {
    const p = planSampling(base);
    if (!p.ok) throw new Error("expected ok");
    const r = p.requirements.find((x) => x.method === "moderated-usability-test");
    expect(r).toMatchObject({ per_segment: 5, total: 10, rule: { id: "usability-5-per-segment" } });
  });
  test("a method without an approved rule asks instead of inventing a number", () => {
    const p = planSampling(base);
    expect(p.ok && p.asks.map((a) => a.method)).toEqual(["unmoderated-usability-test"]);
  });
  test("a user-supplied size answers the ask and is cited as the user's", () => {
    const p = planSampling({ ...base, sample_sizes: { "unmoderated-usability-test": 20 } });
    if (!p.ok) throw new Error("expected ok");
    expect(p.asks).toEqual([]);
    expect(p.requirements.find((x) => x.method === "unmoderated-usability-test"))
      .toMatchObject({ per_segment: 20, total: 40, rule: { id: "user-supplied", source: "context.sample_sizes" } });
  });
  test("user sizes for methods that were not selected are rejected", () => {
    const p = planSampling({ ...base, sample_sizes: { survey: 100 } });
    expect(p.ok).toBe(false);
  });
  test("methods with no participants need no size", () => {
    const p = planSampling(base);
    expect(p.ok && p.requirements.some((r) => r.method === "heuristic-review")).toBe(false);
  });
  test("interview studies carry saturation criteria with no invented number", () => {
    const p = planSampling({ ...base, research_type: "discovery" });
    if (!p.ok) throw new Error("expected ok");
    expect(p.requirements.find((r) => r.method === "contextual-inquiry")?.per_segment).toBe(12);
    expect(p.saturation.length).toBeGreaterThan(0);
    p.saturation.forEach((c) => expect(c).not.toMatch(/\d/));
  });
  test("screener criteria derive from audience and privacy posture", () => {
    const p = planSampling(base);
    expect(p.ok && p.screener.map((c) => c.from)).toEqual(["audience[0]", "audience[1]", "privacy_posture"]);
  });
  test("a method-selection question propagates", () => {
    const p = planSampling({ ...base, research_type: "mixed-methods" });
    expect(p.ok).toBe(false);
  });
});

describe("survey sizing (Cochran)", () => {
  test("asks for population, confidence and margin when absent", () => {
    const p = planSampling({ ...base, research_type: "survey" });
    expect(p.ok && p.asks.map((a) => a.method)).toContain("survey");
  });
  test("computes from user inputs only", () => {
    const p = planSampling({ ...base, research_type: "survey", survey_parameters: { population: 10000, confidence: 0.95, margin: 0.05 } });
    if (!p.ok) throw new Error("expected ok");
    expect(p.survey).toMatchObject({ population: 10000, confidence: 0.95, margin: 0.05, n: 370 });
    expect(p.requirements.find((r) => r.method === "survey")).toMatchObject({ total: 370, rule: { id: "cochran-margin-of-error" } });
  });
  test.each([
    [10000, 0.95, 0.05, 370], [1000, 0.95, 0.05, 278], [1000000, 0.99, 0.03, 1840], [200, 0.9, 0.1, 51],
  ])("N=%d conf=%d e=%d → n=%d", (N, conf, e, n) => {
    expect(surveySampleSize(N, conf as 0.9 | 0.95 | 0.99, e).n).toBe(n);
  });
  test("schema rejects unsupported confidence and impossible margins", () => {
    const ctx = { ...base, research_type: "survey" };
    expect(ResearchContext.safeParse({ ...ctx, survey_parameters: { population: 100, confidence: 0.8, margin: 0.05 } }).success).toBe(false);
    expect(ResearchContext.safeParse({ ...ctx, survey_parameters: { population: 100, confidence: 0.95, margin: 0.6 } }).success).toBe(false);
    expect(ResearchContext.safeParse({ ...ctx, survey_parameters: { population: 0, confidence: 0.95, margin: 0.05 } }).success).toBe(false);
  });
});

describe("golden fixtures", () => {
  test.each(["sentinel-cyber", "butler"])("%s matches expected-sampling.json", (name) => {
    const dir = join(import.meta.dir, "../../fixtures", name);
    const ctx = ResearchContext.parse(JSON.parse(readFileSync(join(dir, "context.json"), "utf8")));
    const expected = JSON.parse(readFileSync(join(dir, "expected-sampling.json"), "utf8"));
    const p = planSampling(ctx);
    if (!p.ok) throw new Error("expected ok");
    expect(p.requirements.map((r) => [r.method, r.per_segment, r.total])).toEqual(expected.requirements);
    expect(p.asks.map((a) => a.method)).toEqual(expected.asks);
  });
});
