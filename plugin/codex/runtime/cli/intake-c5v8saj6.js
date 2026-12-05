// @bun
import {
  NonBlank,
  Slug,
  exports_external
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/schemas/context.ts
var RESEARCH_TYPES = [
  "discovery",
  "generative",
  "evaluative",
  "usability",
  "survey",
  "diary",
  "analytics",
  "accessibility",
  "mixed-methods"
];
var ResearchType = exports_external.enum(RESEARCH_TYPES);
var SINGLE_TYPES = RESEARCH_TYPES.filter((t) => t !== "mixed-methods");
var SingleResearchType = exports_external.enum(RESEARCH_TYPES).exclude(["mixed-methods"]);
var CRITICAL_FIELDS = [
  "project",
  "product",
  "decision",
  "research_questions",
  "audience",
  "research_type",
  "constraints",
  "privacy_posture"
];
var NonEmptyList = exports_external.array(NonBlank).min(1);
var SurveyParameters = exports_external.strictObject({
  population: exports_external.number().int().positive(),
  confidence: exports_external.union([exports_external.literal(0.9), exports_external.literal(0.95), exports_external.literal(0.99)]),
  margin: exports_external.number().gt(0).lt(0.5),
  sampling_frame: NonBlank,
  non_response_risks: exports_external.array(NonBlank).min(1)
});
var shape = {
  project: Slug,
  product: NonBlank,
  decision: NonBlank,
  research_questions: NonEmptyList,
  audience: NonEmptyList,
  research_type: ResearchType,
  constraints: NonEmptyList,
  privacy_posture: NonBlank,
  industry: NonBlank.optional(),
  technology: exports_external.array(NonBlank).optional(),
  success_metrics: exports_external.array(NonBlank).optional(),
  existing_evidence: exports_external.array(NonBlank).optional(),
  hypotheses: exports_external.array(NonBlank).optional(),
  sample_sizes: exports_external.record(exports_external.string().regex(/^[a-z0-9-]+$/), exports_external.number().int().positive()).optional(),
  survey_parameters: SurveyParameters.optional(),
  components: exports_external.array(SingleResearchType).min(2).optional()
};
var ResearchContext = exports_external.strictObject(shape).superRefine((ctx, issues) => {
  if (ctx.components && ctx.research_type !== "mixed-methods") {
    issues.addIssue({ code: "custom", path: ["components"], message: "components are only for mixed-methods research" });
  }
  if (ctx.components && new Set(ctx.components).size !== ctx.components.length) {
    issues.addIssue({ code: "custom", path: ["components"], message: "components must not repeat" });
  }
});
var ResearchContextDraft = exports_external.strictObject({
  project: Slug.optional(),
  product: exports_external.string().optional(),
  decision: exports_external.string().optional(),
  research_questions: exports_external.array(exports_external.string()).optional(),
  audience: exports_external.array(exports_external.string()).optional(),
  research_type: ResearchType.optional(),
  constraints: exports_external.array(exports_external.string()).optional(),
  privacy_posture: exports_external.string().optional(),
  industry: exports_external.string().optional(),
  technology: exports_external.array(exports_external.string()).optional(),
  success_metrics: exports_external.array(exports_external.string()).optional(),
  existing_evidence: exports_external.array(exports_external.string()).optional(),
  hypotheses: exports_external.array(exports_external.string()).optional(),
  components: exports_external.array(ResearchType).optional(),
  sample_sizes: exports_external.record(exports_external.string(), exports_external.number()).optional(),
  survey_parameters: exports_external.object({
    population: exports_external.number().optional(),
    confidence: exports_external.number().optional(),
    margin: exports_external.number().optional(),
    sampling_frame: exports_external.string().optional(),
    non_response_risks: exports_external.array(exports_external.string()).optional()
  }).optional()
});

export { SINGLE_TYPES, CRITICAL_FIELDS, ResearchContext, ResearchContextDraft };
