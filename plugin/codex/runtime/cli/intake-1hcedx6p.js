// @bun
import {
  selectMethods
} from "./intake-y0jpvn7c.js";

// plugin/sensai-ux/src/sampling/rules.ts
var SAMPLING_RULES = {
  usability: {
    id: "usability-5-per-segment",
    statement: "About five participants per distinct user segment per round of moderated usability testing.",
    source: "Nielsen & Landauer (1993), A mathematical model of the finding of usability problems",
    per_segment: 5
  },
  interviews: {
    id: "interviews-12-then-saturation",
    statement: "Start with twelve interviews per homogeneous segment; continue until saturation.",
    source: "Guest, Bunce & Johnson (2006), How many interviews are enough?",
    per_segment: 12
  },
  survey: {
    id: "cochran-margin-of-error",
    statement: "n0 = z\xB2\xB7p(1\u2212p)/e\xB2 with p = 0.5 (most conservative), then the finite-population correction n = n0 / (1 + (n0 \u2212 1)/N), rounded up.",
    source: "Cochran (1977), Sampling Techniques"
  }
};
var METHOD_RULES = {
  "moderated-usability-test": SAMPLING_RULES.usability,
  "stakeholder-interviews": SAMPLING_RULES.interviews,
  "contextual-inquiry": SAMPLING_RULES.interviews,
  "generative-interviews": SAMPLING_RULES.interviews,
  "moderated-interviews": SAMPLING_RULES.interviews,
  "concept-testing": SAMPLING_RULES.interviews
};
var QUALITATIVE_METHODS = new Set([
  "assistive-technology-testing",
  "card-sorting",
  "co-design",
  "concept-testing",
  "contextual-inquiry",
  "diary-study",
  "error-recovery-testing",
  "experience-sampling",
  "generative-interviews",
  "moderated-interviews",
  "moderated-usability-test",
  "stakeholder-interviews",
  "transparency-testing",
  "trust-calibration-testing",
  "unmoderated-usability-test"
]);
var NO_PARTICIPANTS = new Set([
  "journey-mapping",
  "heuristic-review",
  "segmentation",
  "funnel-analysis",
  "cohort-analysis",
  "wcag-review"
]);
var SURVEY_METHOD = "survey";
var SATURATION_CRITERIA = [
  "Stop when further sessions add no new codes to the codebook.",
  "Record the session at which saturation was judged and who judged it.",
  "Judge saturation separately for each segment."
];
var Z_SCORES = { 0.9: 1.645, 0.95: 1.96, 0.99: 2.576 };

// plugin/sensai-ux/src/sampling/survey.ts
function surveySampleSize(population, confidence, margin) {
  const z = Z_SCORES[confidence];
  const p = 0.5;
  const n0 = z * z * p * (1 - p) / (margin * margin);
  const n = Math.min(population, Math.ceil(n0 / (1 + (n0 - 1) / population)));
  return { population, confidence, margin, z, p, n0: Math.round(n0 * 100) / 100, n };
}

// plugin/sensai-ux/src/sampling/plan.ts
var USER_RULE = { id: "user-supplied", statement: "Size supplied by the user.", source: "context.sample_sizes" };
var cite = (r) => ({ id: r.id, statement: r.statement, source: r.source });
function segmentsOf(ctx) {
  return ctx.audience.map((a, i) => ({ id: `S${i + 1}`, description: a, from: `audience[${i}]` }));
}
function surveyRequirement(ctx) {
  const sp = ctx.survey_parameters;
  if (!sp) {
    return { ask: { method: SURVEY_METHOD, question: "Survey sizing needs the population, confidence (0.9, 0.95 or 0.99), margin of error, sampling frame and non-response risks. Set `survey_parameters`." } };
  }
  const size = surveySampleSize(sp.population, sp.confidence, sp.margin);
  return {
    size: { ...size, sampling_frame: sp.sampling_frame, non_response_risks: sp.non_response_risks },
    req: { method: SURVEY_METHOD, per_segment: null, total: size.n, rule: cite(SAMPLING_RULES.survey) }
  };
}
function methodRequirement(m, ctx, segments) {
  const rule = METHOD_RULES[m.id];
  if (rule?.per_segment !== undefined) {
    return { req: { method: m.id, per_segment: rule.per_segment, total: rule.per_segment * segments, rule: cite(rule) } };
  }
  const user = ctx.sample_sizes?.[m.id];
  if (user !== undefined)
    return { req: { method: m.id, per_segment: user, total: user * segments, rule: USER_RULE } };
  return { ask: { method: m.id, question: `No approved sampling rule for ${m.name}. How many participants per segment? Set \`sample_sizes["${m.id}"]\`.` } };
}
function screenerOf(ctx) {
  return [
    ...ctx.audience.map((a, i) => ({ criterion: `Belongs to segment: ${a}`, from: `audience[${i}]` })),
    { criterion: `Agrees to the study's data handling: ${ctx.privacy_posture}`, from: "privacy_posture" }
  ];
}
function limitationsOf(ctx) {
  return ctx.constraints.map((c, i) => ({ criterion: c, from: `constraints[${i}]` }));
}
function planSampling(ctx) {
  const methods = selectMethods(ctx);
  if (!methods.ok)
    return { ok: false, ask: methods.ask };
  const selected = new Set(methods.methods.map((m) => m.id));
  const sized = new Set(methods.methods.filter((m) => !NO_PARTICIPANTS.has(m.id) && m.id !== SURVEY_METHOD && !METHOD_RULES[m.id]).map((m) => m.id));
  const invalid = Object.keys(ctx.sample_sizes ?? {}).filter((id) => !sized.has(id));
  if (invalid.length > 0) {
    return { ok: false, error: `sample_sizes may only name selected methods without an approved rule: ${invalid.join(", ")}` };
  }
  if (ctx.survey_parameters && !selected.has(SURVEY_METHOD)) {
    return { ok: false, error: "survey_parameters is set but survey is not selected" };
  }
  const segments = segmentsOf(ctx);
  const results = methods.methods.filter((m) => !NO_PARTICIPANTS.has(m.id)).map((m) => m.id === SURVEY_METHOD ? surveyRequirement(ctx) : methodRequirement(m, ctx, segments.length));
  const survey = results.find((r) => r.size !== undefined)?.size;
  const saturation = methods.methods.some((m) => QUALITATIVE_METHODS.has(m.id)) ? [...SATURATION_CRITERIA] : [];
  return {
    ok: true,
    segments,
    requirements: results.flatMap((r) => r.req ? [r.req] : []),
    asks: results.flatMap((r) => r.ask ? [r.ask] : []),
    saturation,
    ...survey ? { survey } : {},
    screener: screenerOf(ctx),
    limitations: limitationsOf(ctx)
  };
}

export { planSampling };
