// @bun
import {
  matchResearchTypes
} from "./intake-xvqkhrrd.js";
import {
  SINGLE_TYPES
} from "./intake-c5v8saj6.js";

// plugin/sensai-ux/src/methods/catalogue.ts
var method = (id, name, purpose, ...instruments) => ({ id, name, purpose, instruments });
var METHOD_CATALOGUE = {
  discovery: [
    method("stakeholder-interviews", "Stakeholder interviews", "frame the decision and constraints", "03-interview-guide.md"),
    method("contextual-inquiry", "Contextual inquiry", "observe current work in context", "03-interview-guide.md"),
    method("journey-mapping", "Journey mapping", "synthesise end-to-end experience", "06-analysis-plan.md")
  ],
  generative: [
    method("generative-interviews", "Generative interviews", "uncover needs and mental models", "03-interview-guide.md"),
    method("co-design", "Co-design workshop", "generate options with users", "03-interview-guide.md")
  ],
  evaluative: [
    method("concept-testing", "Concept testing", "test a concept against the decision", "05-usability-test-script.md"),
    method("moderated-interviews", "Moderated interviews", "probe reactions and reasons", "03-interview-guide.md"),
    method("card-sorting", "Card sorting", "test information structure", "05-usability-test-script.md")
  ],
  usability: [
    method("moderated-usability-test", "Moderated usability testing", "observe task success and friction", "05-usability-test-script.md"),
    method("unmoderated-usability-test", "Unmoderated usability testing", "measure task success at larger scale", "05-usability-test-script.md"),
    method("heuristic-review", "Heuristic review", "find known usability problems before sessions", "06-analysis-plan.md")
  ],
  survey: [
    method("survey", "Survey", "measure attitudes at scale", "04-survey-instrument.md"),
    method("segmentation", "Segmentation analysis", "compare groups", "06-analysis-plan.md")
  ],
  diary: [
    method("diary-study", "Diary study", "capture behaviour over time", "diary-protocol.md"),
    method("experience-sampling", "Experience sampling", "capture in-the-moment experience", "diary-protocol.md")
  ],
  analytics: [
    method("funnel-analysis", "Funnel analysis", "locate drop-off", "analytics-instrumentation-plan.md"),
    method("cohort-analysis", "Cohort analysis", "compare behaviour over time", "analytics-instrumentation-plan.md")
  ],
  accessibility: [
    method("wcag-review", "WCAG review", "check conformance", "accessibility-audit.md"),
    method("assistive-technology-testing", "Assistive-technology testing", "test with screen readers and other AT", "accessibility-audit.md")
  ]
};
var AI_EXPERIENCE_METHODS = [
  method("trust-calibration-testing", "Trust calibration testing", "check users rely on AI output as much as it deserves", "ai-trust-assessment.md"),
  method("transparency-testing", "Transparency testing", "check users understand what the AI did and why", "ai-trust-assessment.md"),
  method("error-recovery-testing", "Error-recovery testing", "check users notice and recover from AI mistakes", "ai-trust-assessment.md")
];
var BASELINE_ARTIFACTS = [
  "00-research-brief.md",
  "01-research-plan.md",
  "02-participant-screener.md",
  "03-interview-guide.md",
  "04-survey-instrument.md",
  "05-usability-test-script.md",
  "06-analysis-plan.md",
  "07-findings-report.md",
  "08-insight-register.md",
  "09-recommendations-and-roadmap.md",
  "10-research-ops-log.md",
  "11-eval-report.md",
  "12-improvement-backlog.md"
];

// plugin/sensai-ux/src/methods/triggers.ts
var AI = /\b(LLMs?|AI|machine[- ]learning|generative (AI|models?)|model[- ]generated|copilots?|chatbots?|(AI|virtual) assistants?|AI agents?)\b/i;
var ACCESSIBILITY = /\b(accessibility|a11y|WCAG|screen[- ]readers?|assistive)\b/i;
var DIARY = /\b(diary|experience sampling|over (several|multiple) (days|weeks)|longitudinal)\b/i;
var ANALYTICS = /\b(analytics|funnel|cohort analysis|telemetry events?|instrumentation)\b/i;
var REGULATED = /\b(clinical|HIPAA|medical devices?|regulated research|health ?care|pharma\w*|patients?\s+(?:with|managing|records?|data|safety))\b/i;
var CONDITIONAL_TRIGGERS = [
  { artifact: "ai-trust-assessment.md", need: "AI or LLM experience", pattern: AI, safety: false },
  { artifact: "accessibility-audit.md", need: "accessibility requirement", pattern: ACCESSIBILITY, safety: true },
  { artifact: "diary-protocol.md", need: "behaviour over time", pattern: DIARY, safety: false },
  { artifact: "analytics-instrumentation-plan.md", need: "product analytics", pattern: ANALYTICS, safety: false },
  { artifact: "regulated-research-protocol.md", need: "regulated or clinical research", pattern: REGULATED, safety: true }
];
var NEGATOR_BEFORE = /\b(?:no|without|excluding|exclude[sd]?)\s+(?:[\w-]+\s+){0,2}$/i;
var SCOPED_OUT_AFTER = /^\s*(?:[\w-]+\s+){0,2}(?:is|are)\s+(?:out of scope|not in scope|excluded)\b/i;
function scannedFields(ctx) {
  const list = (name, xs) => (xs ?? []).map((x, i) => [`${name}[${i}]`, x]);
  const one = (name, x) => x === undefined ? [] : [[name, x]];
  return [
    ...one("product", ctx.product),
    ...one("decision", ctx.decision),
    ...one("industry", ctx.industry),
    ...list("research_questions", ctx.research_questions),
    ...list("audience", ctx.audience),
    ...list("constraints", ctx.constraints),
    ...list("technology", ctx.technology),
    ...list("hypotheses", ctx.hypotheses),
    ...list("success_metrics", ctx.success_metrics),
    ...list("existing_evidence", ctx.existing_evidence)
  ];
}
function governedByNegation(text, index, length) {
  return NEGATOR_BEFORE.test(text.slice(0, index)) || SCOPED_OUT_AFTER.test(text.slice(index + length));
}
var isNegatableField = (path) => path.startsWith("constraints[");
function statesNeed(text, trigger, negatable = true) {
  const global = new RegExp(trigger.pattern.source, `${trigger.pattern.flags.replace("g", "")}g`);
  return [...text.matchAll(global)].some((m) => trigger.safety || !negatable || !governedByNegation(text, m.index ?? 0, m[0].length));
}

// plugin/sensai-ux/src/methods/select.ts
var isSingle = (t) => SINGLE_TYPES.includes(t);
function parts(ctx) {
  if (ctx.research_type !== "mixed-methods")
    return [{ type: ctx.research_type, trigger: `research_type=${ctx.research_type}` }];
  if (!ctx.components)
    return;
  return SINGLE_TYPES.filter((t) => ctx.components?.includes(t)).map((t) => ({ type: t, trigger: `components[${ctx.components?.indexOf(t)}]=${t}` }));
}
function suggestions(ctx) {
  const all = ctx.research_questions.flatMap((q, i) => matchResearchTypes(q).filter(isSingle).map((type) => ({ type, from: `research_questions[${i}]` })));
  return all.filter((s, i) => all.findIndex((x) => x.type === s.type) === i);
}
var methodsFor = (ps, ctx) => ps.flatMap(({ type, trigger }) => METHOD_CATALOGUE[type].map((m) => ({
  ...m,
  rationale: `${m.name} to ${m.purpose}, informing: ${ctx.decision}`,
  triggered_by: trigger
})));
function statedNeeds(ctx) {
  const fields = scannedFields(ctx);
  return CONDITIONAL_TRIGGERS.flatMap((trigger) => {
    const hit = fields.find(([path, text]) => statesNeed(text, trigger, isNegatableField(path)));
    return hit ? [{ artifact: trigger.artifact, need: trigger.need, triggered_by: hit[0] }] : [];
  });
}
function aiMethods(needs, ctx) {
  const ai = needs.find((n) => n.artifact === "ai-trust-assessment.md");
  return ai ? AI_EXPERIENCE_METHODS.map((m) => ({
    ...m,
    rationale: `${m.name} to ${m.purpose}, informing: ${ctx.decision}`,
    triggered_by: ai.triggered_by
  })) : [];
}
function conditionalArtifacts(byNeed, methods) {
  const baseline = new Set(BASELINE_ARTIFACTS);
  const byMethod = methods.flatMap((m) => m.instruments.filter((i) => !baseline.has(i)).map((artifact) => ({ artifact, need: `instrument for ${m.name}`, triggered_by: `method=${m.id}` })));
  const all = [...byNeed, ...byMethod];
  return all.filter((a, i) => all.findIndex((x) => x.artifact === a.artifact) === i);
}
function selectMethods(ctx) {
  const ps = parts(ctx);
  if (!ps) {
    return {
      ok: false,
      ask: "Mixed-methods research: which research types should be combined? Set `components` in context.json (at least two).",
      suggested_components: suggestions(ctx)
    };
  }
  const needs = statedNeeds(ctx);
  const methods = [...methodsFor(ps, ctx), ...aiMethods(needs, ctx)];
  return {
    ok: true,
    research_type: ctx.research_type,
    components: ps.map((p) => p.type),
    methods,
    artifacts: [...BASELINE_ARTIFACTS],
    conditional_artifacts: conditionalArtifacts(needs, methods)
  };
}

export { selectMethods };
