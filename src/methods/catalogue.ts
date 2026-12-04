import type { RESEARCH_TYPES } from "../schemas/context";

export type ResearchTypeName = (typeof RESEARCH_TYPES)[number];
export type SingleType = Exclude<ResearchTypeName, "mixed-methods">;

export interface MethodSpec {
  readonly id: string;
  readonly name: string;
  readonly purpose: string;
  readonly instruments: readonly string[];
}

/** docs/RESEARCH-METHODOLOGY.md § Method selection, as data. Order is the recommended order. */
export const METHOD_CATALOGUE: Readonly<Record<SingleType, readonly MethodSpec[]>> = {
  discovery: [
    { id: "stakeholder-interviews", name: "Stakeholder interviews", purpose: "frame the decision and constraints", instruments: ["03-interview-guide.md"] },
    { id: "contextual-inquiry", name: "Contextual inquiry", purpose: "observe current work in context", instruments: ["03-interview-guide.md"] },
    { id: "journey-mapping", name: "Journey mapping", purpose: "synthesise end-to-end experience", instruments: ["06-analysis-plan.md"] },
  ],
  generative: [
    { id: "generative-interviews", name: "Generative interviews", purpose: "uncover needs and mental models", instruments: ["03-interview-guide.md"] },
    { id: "co-design", name: "Co-design workshop", purpose: "generate options with users", instruments: ["03-interview-guide.md"] },
  ],
  evaluative: [
    { id: "concept-testing", name: "Concept testing", purpose: "test a concept against the decision", instruments: ["05-usability-test-script.md"] },
    { id: "moderated-interviews", name: "Moderated interviews", purpose: "probe reactions and reasons", instruments: ["03-interview-guide.md"] },
    { id: "card-sorting", name: "Card sorting", purpose: "test information structure", instruments: ["05-usability-test-script.md"] },
  ],
  usability: [
    { id: "moderated-usability-test", name: "Moderated usability testing", purpose: "observe task success and friction", instruments: ["05-usability-test-script.md"] },
    { id: "heuristic-review", name: "Heuristic review", purpose: "find known usability problems before sessions", instruments: ["06-analysis-plan.md"] },
  ],
  survey: [
    { id: "survey", name: "Survey", purpose: "measure attitudes at scale", instruments: ["04-survey-instrument.md"] },
    { id: "segmentation", name: "Segmentation analysis", purpose: "compare groups", instruments: ["06-analysis-plan.md"] },
  ],
  diary: [
    { id: "diary-study", name: "Diary study", purpose: "capture behaviour over time", instruments: ["diary-protocol.md"] },
  ],
  analytics: [
    { id: "funnel-analysis", name: "Funnel analysis", purpose: "locate drop-off", instruments: ["analytics-instrumentation-plan.md"] },
    { id: "cohort-analysis", name: "Cohort analysis", purpose: "compare behaviour over time", instruments: ["analytics-instrumentation-plan.md"] },
  ],
  accessibility: [
    { id: "wcag-review", name: "WCAG review", purpose: "check conformance", instruments: ["accessibility-audit.md"] },
    { id: "assistive-technology-testing", name: "Assistive-technology testing", purpose: "test with screen readers and other AT", instruments: ["accessibility-audit.md"] },
  ],
};

/** The fixed baseline set (plans/auto-uiux.md). Always produced. */
export const BASELINE_ARTIFACTS = [
  "00-research-brief.md", "01-research-plan.md", "02-participant-screener.md", "03-interview-guide.md",
  "04-survey-instrument.md", "05-usability-test-script.md", "06-analysis-plan.md", "07-findings-report.md",
  "08-insight-register.md", "09-recommendations-and-roadmap.md", "10-research-ops-log.md",
  "11-eval-report.md", "12-improvement-backlog.md",
] as const;

/** Conditional artifacts, added only when the context states a matching need. */
export const CONDITIONAL_TRIGGERS: ReadonlyArray<{ readonly artifact: string; readonly need: string; readonly pattern: RegExp }> = [
  { artifact: "ai-trust-assessment.md", need: "AI or LLM experience", pattern: /\b(LLMs?|AI|machine[- ]learning|generative|model[- ]generated)\b/i },
  { artifact: "accessibility-audit.md", need: "accessibility requirement", pattern: /\b(WCAG|accessib\w*|screen[- ]reader|assistive)\b/i },
  { artifact: "diary-protocol.md", need: "behaviour over time", pattern: /\b(diary|over (several|multiple) (days|weeks)|longitudinal)\b/i },
  { artifact: "analytics-instrumentation-plan.md", need: "product analytics", pattern: /\b(analytics|funnel|cohort|telemetry events?|instrumentation)\b/i },
  { artifact: "regulated-research-protocol.md", need: "regulated or clinical research", pattern: /\b(clinical|patients?|HIPAA|medical device|regulated research)\b/i },
];
