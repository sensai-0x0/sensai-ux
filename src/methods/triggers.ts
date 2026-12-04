import type { ResearchContext } from "../schemas/context";

export interface Trigger { readonly artifact: string; readonly need: string; readonly pattern: RegExp }

/** Conditional artifacts, added only when the context states a matching need (independent review M2/M3). */
export const CONDITIONAL_TRIGGERS: readonly Trigger[] = [
  {
    artifact: "ai-trust-assessment.md",
    need: "AI or LLM experience",
    pattern: /\b(LLMs?|AI|machine[- ]learning|generative (AI|models?)|model[- ]generated|copilots?|chatbots?|(AI|virtual) assistants?|AI agents?)\b/i,
  },
  {
    artifact: "accessibility-audit.md",
    need: "accessibility requirement",
    pattern: /\b(accessibility|a11y|WCAG|screen[- ]readers?|assistive)\b/i,
  },
  {
    artifact: "diary-protocol.md",
    need: "behaviour over time",
    pattern: /\b(diary|experience sampling|over (several|multiple) (days|weeks)|longitudinal)\b/i,
  },
  {
    artifact: "analytics-instrumentation-plan.md",
    need: "product analytics",
    pattern: /\b(analytics|funnel|cohort analysis|telemetry events?|instrumentation)\b/i,
  },
  {
    artifact: "regulated-research-protocol.md",
    need: "regulated or clinical research",
    pattern: /\b(clinical|HIPAA|medical devices?|regulated research|health ?care|pharma\w*|patients?\s+(?:with|managing|records?|data|safety))\b/i,
  },
];

/** Clauses that negate or exclude ("No AI features", "without analytics") state the absence of a need. */
const NEGATED_CLAUSE = /\b(no|not|without|never|exclude[sd]?|excluding|none)\b|n't\b/i;
const CLAUSE_SPLIT = /[.;,]|\bbut\b/i;

/** Every free-text context field, with its path for traceability. */
export function scannedFields(ctx: ResearchContext): Array<readonly [string, string]> {
  const list = (name: string, xs: readonly string[] | undefined) =>
    (xs ?? []).map((x, i) => [`${name}[${i}]`, x] as const);
  const one = (name: string, x: string | undefined) => (x === undefined ? [] : [[name, x] as const]);
  return [
    ...one("product", ctx.product), ...one("decision", ctx.decision), ...one("industry", ctx.industry),
    ...list("research_questions", ctx.research_questions), ...list("audience", ctx.audience),
    ...list("constraints", ctx.constraints), ...list("technology", ctx.technology),
    ...list("hypotheses", ctx.hypotheses), ...list("success_metrics", ctx.success_metrics),
    ...list("existing_evidence", ctx.existing_evidence),
  ];
}

/** True when a non-negated clause of the text matches the pattern. */
export function statesNeed(text: string, pattern: RegExp): boolean {
  return text.split(CLAUSE_SPLIT).some((clause) => !NEGATED_CLAUSE.test(clause) && pattern.test(clause));
}
