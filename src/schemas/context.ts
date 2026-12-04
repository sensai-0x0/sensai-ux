import { z } from "zod";
import { NonBlank, Slug } from "./common";

export const RESEARCH_TYPES = [
  "discovery", "generative", "evaluative", "usability", "survey", "diary",
  "analytics", "accessibility", "mixed-methods",
] as const;
export const ResearchType = z.enum(RESEARCH_TYPES);

/** Decision-critical fields, in the order intake asks for them (docs/RESEARCH-METHODOLOGY.md). */
export const CRITICAL_FIELDS = [
  "project", "product", "decision", "research_questions", "audience",
  "research_type", "constraints", "privacy_posture",
] as const;
export type CriticalField = (typeof CRITICAL_FIELDS)[number];

const NonEmptyList = z.array(NonBlank).min(1);

const shape = {
  project: Slug,
  product: NonBlank,
  decision: NonBlank,
  research_questions: NonEmptyList,
  audience: NonEmptyList,
  research_type: ResearchType,
  constraints: NonEmptyList,
  privacy_posture: NonBlank,
  industry: NonBlank.optional(),
  technology: z.array(NonBlank).optional(),
  success_metrics: z.array(NonBlank).optional(),
  existing_evidence: z.array(NonBlank).optional(),
  hypotheses: z.array(NonBlank).optional(),
};

export const ResearchContext = z.strictObject(shape);
export type ResearchContext = z.infer<typeof ResearchContext>;

/** Intake draft: any subset; blank values allowed so intake can report them as missing. */
export const ResearchContextDraft = z.strictObject({
  project: Slug.optional(),
  product: z.string().optional(),
  decision: z.string().optional(),
  research_questions: z.array(z.string()).optional(),
  audience: z.array(z.string()).optional(),
  research_type: ResearchType.optional(),
  constraints: z.array(z.string()).optional(),
  privacy_posture: z.string().optional(),
  industry: z.string().optional(),
  technology: z.array(z.string()).optional(),
  success_metrics: z.array(z.string()).optional(),
  existing_evidence: z.array(z.string()).optional(),
  hypotheses: z.array(z.string()).optional(),
});
export type ResearchContextDraft = z.infer<typeof ResearchContextDraft>;
