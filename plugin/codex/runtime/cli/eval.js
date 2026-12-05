// @bun
import {
  planSampling
} from "./intake-1hcedx6p.js";
import {
  selectMethods
} from "./intake-y0jpvn7c.js";
import {
  assessIntake
} from "./intake-xvqkhrrd.js";
import {
  checkReview,
  recordReview
} from "./intake-b73ch1kz.js";
import {
  citedIds,
  validateProject
} from "./intake-6dpybd4a.js";
import {
  ResearchContext
} from "./intake-c5v8saj6.js";
import {
  appendFeedback,
  readFeedback
} from "./intake-jmj8cyr1.js";
import"./intake-chqe4x23.js";
import {
  resume,
  writeCheckpoint
} from "./intake-ve8z0gec.js";
import {
  systemClock
} from "./intake-jzxzydys.js";
import {
  EXIT,
  main,
  processIo
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/cli/eval.ts
import { execSync } from "child_process";
import { mkdirSync, writeFileSync as writeFileSync2 } from "fs";
import { join as join5, resolve } from "path";

// plugin/sensai-ux/src/eval/run.ts
import { existsSync as existsSync3, readdirSync, readFileSync as readFileSync3 } from "fs";
import { basename, join as join4 } from "path";

// plugin/sensai-ux/src/eval/bad.ts
import { cpSync as cpSync2, existsSync as existsSync2 } from "fs";
import { join as join2 } from "path";

// plugin/sensai-ux/src/eval/workspace.ts
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
var GOLDEN_FILES = ["context.json", "evidence.json", "brief.md"];
var EXPECTATION_FILES = ["expected-methods.json", "expected-sampling.json"];
function withWorkspace(fixtureDir, fn) {
  const work = mkdtempSync(join(tmpdir(), "uiux-eval-"));
  try {
    [...GOLDEN_FILES, ...EXPECTATION_FILES].forEach((f) => {
      const src = join(fixtureDir, f);
      if (existsSync(src))
        cpSync(src, join(work, f));
    });
    return fn(work);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
function readJsonFile(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

// plugin/sensai-ux/src/eval/bad.ts
function runBadCase(work, fixtureDir) {
  const badDir = join2(fixtureDir, "bad");
  ["brief.md", "evidence.json"].forEach((f) => {
    if (existsSync2(join2(badDir, f)))
      cpSync2(join2(badDir, f), join2(work, f));
  });
  const expected = readJsonFile(join2(badDir, "expected.json"));
  const validation = validateProject(work);
  const validationCodes = [...new Set(validation.issues.filter((i) => i.severity === "error").map((i) => i.code))];
  const reviewCodes = existsSync2(join2(badDir, "review.json")) ? checkReview(work, readJsonFile(join2(badDir, "review.json"))).map((i) => i.code) : [];
  const missing = [
    ...expected.validation_codes.filter((c) => !validationCodes.includes(c)),
    ...expected.review_codes.filter((c) => !reviewCodes.includes(c))
  ];
  return {
    rejected: !validation.ok && reviewCodes.length > 0 && missing.length === 0,
    validation_codes: validationCodes,
    review_codes: reviewCodes,
    missing_codes: missing
  };
}

// plugin/sensai-ux/src/eval/golden.ts
import { readFileSync as readFileSync2, writeFileSync } from "fs";
import { join as join3 } from "path";
var AUTHOR = "research-author";
var REVIEWER = "independent-reviewer";
function attempt(step, fn) {
  try {
    const r = fn();
    return r === true ? { step, ok: true } : { step, ok: false, detail: r === false ? "check failed" : r };
  } catch (e) {
    return { step, ok: false, detail: e.message };
  }
}
var review = (reviewer, clock) => ({
  artifact: "brief.md",
  author: AUTHOR,
  reviewer,
  verdict: "approve",
  findings: [],
  reviewed_at: clock().toISOString()
});
var sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function methodSelectionMatches(work) {
  const expected = readJsonFile(join3(work, "expected-methods.json"));
  const plan = selectMethods(ResearchContext.parse(readJsonFile(join3(work, "context.json"))));
  if (!plan.ok)
    return plan.ask;
  const methods = plan.methods.map((m) => m.id);
  const conditional = plan.conditional_artifacts.map((a) => a.artifact);
  return sameList(methods, expected.methods) && sameList(conditional, expected.conditional_artifacts) || `got methods=${methods.join(",")} conditional=${conditional.join(",")}`;
}
function samplingMatches(work) {
  const expected = readJsonFile(join3(work, "expected-sampling.json"));
  const plan = planSampling(ResearchContext.parse(readJsonFile(join3(work, "context.json"))));
  if (!plan.ok)
    return "error" in plan ? plan.error : plan.ask;
  const got = JSON.stringify({
    segments: plan.segments.map((s) => [s.id, s.from]),
    requirements: plan.requirements.map((r) => [r.method, r.per_segment, r.total]),
    asks: plan.asks.map((a) => a.method),
    saturation: plan.saturation,
    screener: plan.screener.map((c) => [c.criterion, c.from]),
    limitations: plan.limitations.map((c) => [c.criterion, c.from]),
    survey: plan.survey ?? null
  });
  return got === JSON.stringify(expected) || `got ${got}`;
}
function runGoldenSteps(work, clock) {
  const project = String(readJsonFile(join3(work, "context.json")).project);
  return [
    attempt("intake", () => {
      const a = assessIntake(readJsonFile(join3(work, "context.json")));
      return a.complete || `missing: ${[...a.missing, ...a.errors].join(", ")}`;
    }),
    attempt("method-selection", () => methodSelectionMatches(work)),
    attempt("sampling", () => samplingMatches(work)),
    attempt("validate", () => {
      const r = validateProject(work);
      return r.ok || r.issues.filter((i) => i.severity === "error").map((i) => i.code).join(", ");
    }),
    attempt("independent-review", () => {
      const r = recordReview(work, review(REVIEWER, clock));
      return r.ok || r.issues.map((i) => i.code).join(", ");
    }),
    attempt("self-review-rejected", () => checkReview(work, review(AUTHOR, clock)).some((i) => i.code === "SELF_REVIEW")),
    attempt("namespaced-self-review-rejected", () => checkReview(work, review(`sensai-uiux:${AUTHOR}@sonnet`, clock)).some((i) => i.code === "SELF_REVIEW")),
    attempt("feedback", () => {
      appendFeedback(join3(work, "feedback.jsonl"), {
        loop: "fast",
        kind: "outcome",
        scope: `project:${project}`,
        summary: "M0 slice completed",
        provenance: { actor: "agent:supervisor", evidence: ["test:eval-golden"] }
      }, clock);
      return readFeedback(join3(work, "feedback.jsonl")).length === 1;
    }),
    attempt("checkpoint-resume", () => {
      writeCheckpoint(work, "reviewed", [...GOLDEN_FILES, "reviews.jsonl", "feedback.jsonl"], clock);
      const r = resume(work);
      return r.status === "ok" || r.status;
    }),
    attempt("stale-detected", () => {
      writeFileSync(join3(work, "brief.md"), `${readFileSync2(join3(work, "brief.md"), "utf8")}
`);
      return resume(work).status === "stale";
    })
  ];
}

// plugin/sensai-ux/src/eval/run.ts
function citationStats(fixtureDir) {
  try {
    const ids = new Set(readJsonFile(join4(fixtureDir, "evidence.json")).map((e) => e.id));
    const cited = citedIds(readFileSync3(join4(fixtureDir, "brief.md"), "utf8"));
    return { total: cited.length, resolved: cited.filter((c) => ids.has(c)).length };
  } catch (e) {
    return { total: 0, resolved: 0, error: e.message };
  }
}
function runFixture(fixtureDir, clock) {
  const meta = existsSync3(join4(fixtureDir, "fixture.json")) ? readJsonFile(join4(fixtureDir, "fixture.json")) : {};
  const steps = withWorkspace(fixtureDir, (work) => runGoldenSteps(work, clock));
  const bad = withWorkspace(fixtureDir, (work) => runBadCase(work, fixtureDir));
  return {
    name: meta.name ?? basename(fixtureDir),
    version: meta.version ?? 0,
    golden: { ok: steps.every((s) => s.ok), steps },
    bad,
    citations: citationStats(fixtureDir)
  };
}
function runAll(fixturesRoot, clock) {
  const dirs = existsSync3(fixturesRoot) ? readdirSync(fixturesRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];
  const fixtures = dirs.map((d) => runFixture(join4(fixturesRoot, d), clock));
  const n = fixtures.length;
  const passed = fixtures.filter((f) => f.golden.ok).length;
  const rejected = fixtures.filter((f) => f.bad.rejected).length;
  const total = fixtures.reduce((s, f) => s + f.citations.total, 0);
  const resolved = fixtures.reduce((s, f) => s + f.citations.resolved, 0);
  const unreadable = fixtures.some((f) => f.citations.error !== undefined);
  const validity = total === 0 || unreadable ? 0 : resolved / total;
  return {
    created_at: clock().toISOString(),
    fixtures,
    metrics: { fixtures_pass: passed, bad_rejected: rejected, citation_validity: validity },
    gates: [
      { name: "golden fixtures pass end to end", pass: n > 0 && passed === n, value: `${passed}/${n}` },
      { name: "seeded bad cases rejected", pass: n > 0 && rejected === n, value: `${rejected}/${n}` },
      { name: "citation validity 100%", pass: validity === 1, value: `${(validity * 100).toFixed(1)}%` }
    ]
  };
}
var gatesPass = (card) => card.gates.every((g) => g.pass);

// plugin/sensai-ux/src/cli/eval.ts
var ROOT = resolve(import.meta.dir, "../..");
function flag(args, name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
function commit() {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "unknown";
  }
}
var mark = (ok) => ok ? "\u2713" : "\u2717";
function goldenLine(f) {
  const steps = f.golden.steps.map((s) => s.ok ? s.step : `${s.step}(${s.detail ?? "failed"})`);
  return `${mark(f.golden.ok)} ${f.name} golden  ${steps.join(" \u2192 ")}`;
}
function badLine(f) {
  const caught = [...f.bad.validation_codes, ...f.bad.review_codes].join(", ");
  const missing = f.bad.missing_codes.length > 0 ? ` MISSING: ${f.bad.missing_codes.join(", ")}` : "";
  return `${mark(f.bad.rejected)} ${f.name} bad     caught: ${caught}${missing}`;
}
function run(args, io = processIo, clock = systemClock) {
  const fixtures = flag(args, "--fixtures", join5(ROOT, "fixtures"));
  const cards = flag(args, "--cards", join5(ROOT, "evals", "cards"));
  const card = { ...runAll(fixtures, clock), commit: commit() };
  const pass = gatesPass(card);
  mkdirSync(cards, { recursive: true });
  const name = `${card.created_at.replace(/[:.]/g, "-")}-${card.commit}.json`;
  writeFileSync2(join5(cards, name), `${JSON.stringify(card, null, 2)}
`);
  card.fixtures.forEach((f) => {
    io.stdout(goldenLine(f));
    io.stdout(badLine(f));
  });
  card.gates.forEach((g) => io.stdout(`${g.pass ? "PASS" : "FAIL"} ${g.name}: ${g.value}`));
  io.stdout(`card: ${join5(cards, name)}`);
  return pass ? EXIT.ok : EXIT.fail;
}
main(import.meta, (a) => run(a));
export {
  run
};
