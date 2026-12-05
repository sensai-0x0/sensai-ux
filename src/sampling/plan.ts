import { selectMethods, type SelectedMethod } from "../methods/select";
import type { ResearchContext } from "../schemas/context";
import {
  METHOD_RULES, NO_PARTICIPANTS, SATURATION_CRITERIA, SAMPLING_RULES, SURVEY_METHOD, type SamplingRule,
} from "./rules";
import { surveySampleSize, type SurveySize } from "./survey";

export { SAMPLING_RULES } from "./rules";
export { surveySampleSize } from "./survey";

export interface Segment { readonly id: string; readonly description: string; readonly from: string }
export interface Requirement {
  readonly method: string;
  readonly per_segment: number | null;
  readonly total: number;
  readonly rule: Pick<SamplingRule, "id" | "statement" | "source">;
}
export interface Ask { readonly method: string; readonly question: string }
export interface Criterion { readonly criterion: string; readonly from: string }

export type SamplingPlan =
  | {
    readonly ok: true;
    readonly segments: readonly Segment[];
    readonly requirements: readonly Requirement[];
    readonly asks: readonly Ask[];
    readonly saturation: readonly string[];
    readonly survey?: SurveySize;
    readonly screener: readonly Criterion[];
  }
  | { readonly ok: false; readonly ask: string };

interface Outcome { readonly req?: Requirement; readonly ask?: Ask; readonly size?: SurveySize }

const USER_RULE = { id: "user-supplied", statement: "Size supplied by the user.", source: "context.sample_sizes" };
const cite = (r: SamplingRule) => ({ id: r.id, statement: r.statement, source: r.source });

function segmentsOf(ctx: ResearchContext): Segment[] {
  return ctx.audience.map((a, i) => ({ id: `S${i + 1}`, description: a, from: `audience[${i}]` }));
}

function surveyRequirement(ctx: ResearchContext): Outcome {
  const sp = ctx.survey_parameters;
  if (!sp) {
    return { ask: { method: SURVEY_METHOD, question: "Survey sizing needs the population size, confidence (0.9, 0.95 or 0.99) and margin of error. Set `survey_parameters`." } };
  }
  const size = surveySampleSize(sp.population, sp.confidence, sp.margin);
  return { size, req: { method: SURVEY_METHOD, per_segment: null, total: size.n, rule: cite(SAMPLING_RULES.survey) } };
}

function methodRequirement(m: SelectedMethod, ctx: ResearchContext, segments: number): Outcome {
  const user = ctx.sample_sizes?.[m.id];
  const rule = METHOD_RULES[m.id];
  if (user !== undefined) return { req: { method: m.id, per_segment: user, total: user * segments, rule: USER_RULE } };
  if (rule?.per_segment !== undefined) {
    return { req: { method: m.id, per_segment: rule.per_segment, total: rule.per_segment * segments, rule: cite(rule) } };
  }
  return { ask: { method: m.id, question: `No approved sampling rule for ${m.name}. How many participants per segment? Set \`sample_sizes["${m.id}"]\`.` } };
}

function screenerOf(ctx: ResearchContext): Criterion[] {
  return [
    ...ctx.audience.map((a, i) => ({ criterion: `Belongs to segment: ${a}`, from: `audience[${i}]` })),
    { criterion: `Agrees to the study's data handling: ${ctx.privacy_posture}`, from: "privacy_posture" },
  ];
}

/** Deterministic sampling plan (F10). Every number comes from an approved rule or the user. */
export function planSampling(ctx: ResearchContext): SamplingPlan {
  const methods = selectMethods(ctx);
  if (!methods.ok) return { ok: false, ask: methods.ask };
  const selected = new Set(methods.methods.map((m) => m.id));
  const stray = Object.keys(ctx.sample_sizes ?? {}).filter((id) => !selected.has(id));
  if (stray.length > 0) return { ok: false, ask: `sample_sizes names methods that were not selected: ${stray.join(", ")}` };
  const segments = segmentsOf(ctx);
  const results: Outcome[] = methods.methods.filter((m) => !NO_PARTICIPANTS.has(m.id)).map((m) =>
    m.id === SURVEY_METHOD ? surveyRequirement(ctx) : methodRequirement(m, ctx, segments.length));
  const survey = results.find((r) => r.size !== undefined)?.size;
  const interviewing = methods.methods.some((m) => METHOD_RULES[m.id] === SAMPLING_RULES.interviews);
  return {
    ok: true,
    segments,
    requirements: results.flatMap((r) => (r.req ? [r.req] : [])),
    asks: results.flatMap((r) => (r.ask ? [r.ask] : [])),
    saturation: interviewing ? [...SATURATION_CRITERIA] : [],
    ...(survey ? { survey } : {}),
    screener: screenerOf(ctx),
  };
}
