// @bun
import {
  CRITICAL_FIELDS,
  ResearchContext,
  ResearchContextDraft
} from "./intake-c5v8saj6.js";

// plugin/sensai-ux/src/intake/missing-fields.ts
var TYPE_SIGNALS = [
  ["usability", /\busability\b|\busability test/i],
  ["survey", /\bsurvey|questionnaire/i],
  ["accessibility", /\baccessib|\bwcag\b|screen reader/i],
  ["analytics", /\banalytics\b|\bfunnel\b|\bcohort\b/i],
  ["diary", /\bdiary\b|experience sampling/i],
  ["discovery", /\bdiscovery\b|\bexplore how\b|contextual inquiry/i],
  ["evaluative", /\bevaluat|concept test/i],
  ["generative", /\bgenerative\b|\bideation\b/i]
];
function isPresent(value) {
  if (value === undefined || value === null)
    return false;
  if (typeof value === "string")
    return value.trim().length > 0;
  if (Array.isArray(value))
    return value.some((v) => typeof v === "string" && v.trim().length > 0);
  return true;
}
function missingCriticalFields(draft) {
  const base = CRITICAL_FIELDS.filter((f) => !isPresent(draft[f]));
  const needsComponents = draft.research_type === "mixed-methods" && (draft.components?.length ?? 0) < 2;
  return needsComponents ? [...base, "components"] : base;
}
function matchResearchTypes(text) {
  return TYPE_SIGNALS.filter(([, re]) => re.test(text)).map(([t]) => t);
}
function classifyResearchType(text) {
  const hits = matchResearchTypes(text);
  if (hits.length === 0)
    return;
  return hits.length === 1 ? hits[0] : "mixed-methods";
}
function strictErrors(draft) {
  const r = ResearchContext.safeParse(draft);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
}
function assessIntake(input) {
  const parsed = ResearchContextDraft.safeParse(input);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`);
    return { complete: false, missing: [], errors };
  }
  const draft = parsed.data;
  const missing = missingCriticalFields(draft);
  const fullErrors = missing.length === 0 ? strictErrors(draft) : [];
  const suggestion = draft.research_type ? undefined : classifyResearchType([draft.product, ...draft.research_questions ?? []].join(" "));
  return {
    complete: missing.length === 0 && fullErrors.length === 0,
    missing,
    errors: fullErrors,
    ...suggestion ? { suggested_research_type: suggestion } : {}
  };
}

export { matchResearchTypes, assessIntake };
