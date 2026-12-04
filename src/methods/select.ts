import { classifyResearchType } from "../intake/missing-fields";
import type { ResearchContext } from "../schemas/context";
import {
  BASELINE_ARTIFACTS, CONDITIONAL_TRIGGERS, METHOD_CATALOGUE, type MethodSpec, type SingleType,
} from "./catalogue";

export { BASELINE_ARTIFACTS, METHOD_CATALOGUE } from "./catalogue";

export interface SelectedMethod extends MethodSpec {
  readonly rationale: string;
  readonly triggered_by: string;
}

export interface ConditionalArtifact { readonly artifact: string; readonly need: string; readonly triggered_by: string }

export type MethodPlan =
  | {
    readonly ok: true;
    readonly research_type: ResearchContext["research_type"];
    readonly components: readonly SingleType[];
    readonly methods: readonly SelectedMethod[];
    readonly artifacts: readonly string[];
    readonly conditional_artifacts: readonly ConditionalArtifact[];
  }
  | { readonly ok: false; readonly ask: string };

/** Context fields scanned for conditional needs, with their paths for traceability. */
function scannedFields(ctx: ResearchContext): Array<readonly [string, string]> {
  const list = (name: string, xs: readonly string[] | undefined) => (xs ?? []).map((x, i) => [`${name}[${i}]`, x] as const);
  return [
    ["product", ctx.product], ["decision", ctx.decision],
    ...list("research_questions", ctx.research_questions), ...list("constraints", ctx.constraints),
    ...list("technology", ctx.technology), ...list("hypotheses", ctx.hypotheses),
  ];
}

function components(ctx: ResearchContext): SingleType[] | undefined {
  if (ctx.research_type !== "mixed-methods") return [ctx.research_type];
  const types = ctx.research_questions.map(classifyResearchType)
    .filter((t): t is SingleType => t !== undefined && t !== "mixed-methods");
  const unique = [...new Set(types)].sort();
  return unique.length >= 2 ? unique : undefined;
}

function methodsFor(types: readonly SingleType[], ctx: ResearchContext): SelectedMethod[] {
  return types.flatMap((t) => METHOD_CATALOGUE[t].map((m) => ({
    ...m,
    rationale: `${m.name} to ${m.purpose}, informing: ${ctx.decision}`,
    triggered_by: ctx.research_type === "mixed-methods" ? `research_type=mixed-methods→${t}` : `research_type=${t}`,
  })));
}

function conditionalArtifacts(ctx: ResearchContext): ConditionalArtifact[] {
  const fields = scannedFields(ctx);
  return CONDITIONAL_TRIGGERS.flatMap(({ artifact, need, pattern }) => {
    const hit = fields.find(([, text]) => pattern.test(text));
    return hit ? [{ artifact, need, triggered_by: hit[0] }] : [];
  });
}

/** Deterministic method selection (F09). Never guesses: unclassifiable mixed-methods asks the user. */
export function selectMethods(ctx: ResearchContext): MethodPlan {
  const parts = components(ctx);
  if (!parts) {
    return { ok: false, ask: "Mixed-methods research: which methods should be combined? Name at least two research types or add questions that state them." };
  }
  return {
    ok: true,
    research_type: ctx.research_type,
    components: parts,
    methods: methodsFor(parts, ctx),
    artifacts: [...BASELINE_ARTIFACTS],
    conditional_artifacts: conditionalArtifacts(ctx),
  };
}
